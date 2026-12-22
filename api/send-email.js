import nodemailer from 'nodemailer';

const RECIPIENT = 'mervoltelektrik@gmail.com';
const LIMITS = { name: 100, phone: 30, message: 3000 };

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || RECIPIENT,
    pass: process.env.EMAIL_PASS,
  },
});

// Best effort: the counter lives in one function instance and resets when it is recycled.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map();

function isRateLimited(ip, now = Date.now()) {
  for (const [key, times] of hits) {
    if (now - times[times.length - 1] > WINDOW_MS) hits.delete(key);
  }
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) return true;
  hits.set(ip, [...recent, now]);
  return false;
}

function isSameOrigin(req) {
  const { origin, host } = req.headers;
  if (!origin) return true;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function readField(body, key) {
  const value = body && body[key];
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed && trimmed.length <= LIMITS[key] ? trimmed : null;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!isSameOrigin(req)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  let body;
  try {
    body = req.body; // Vercel throws here when the JSON is malformed
  } catch {
    return res.status(400).json({ error: 'Invalid request' });
  }

  // Hidden field that people never see; bots that fill it get a silent success.
  if (body && body.website) {
    return res.status(200).json({ message: 'Email sent successfully' });
  }

  const name = readField(body, 'name');
  const phone = readField(body, 'phone');
  const message = readField(body, 'message');
  if (!name || !message || !phone || !/^[\d\s()+./-]{7,}$/.test(phone)) {
    return res.status(400).json({ error: 'Invalid request' });
  }

  const ip = String(req.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim();
  if (isRateLimited(ip)) {
    return res.status(429).json({ error: 'Too many requests' });
  }

  try {
    // Plain text only, so nothing a visitor types can be rendered as HTML.
    await transporter.sendMail({
      from: process.env.EMAIL_USER || RECIPIENT,
      to: RECIPIENT,
      subject: 'Yeni İletişim Formu Mesajı',
      text: `İsim: ${name}\nTelefon: ${phone}\n\nMesaj:\n${message}\n`,
    });
    return res.status(200).json({ message: 'Email sent successfully' });
  } catch (error) {
    console.error('Error sending email:', error.code || error.message);
    return res.status(500).json({ error: 'Failed to send email' });
  }
}
