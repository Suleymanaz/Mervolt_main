import { render, screen } from '@testing-library/react';
import App from './App';

beforeEach(() => {
  window.history.pushState({}, '', '/?admin=true');
});

test('site açılır, form ve yönetim paneli sunmaz', () => {
  const { container } = render(<App />);
  expect(screen.getByText('Teklif için arayın')).toBeInTheDocument();
  expect(container.querySelector('form, input, textarea')).toBeNull();
});

test('boş referans ve marka bölümleri gösterilmez', () => {
  const { container } = render(<App />);
  expect(screen.queryByText(/henüz .* eklenmemiş/i)).toBeNull();
  expect(container.querySelector('#references')).toBeNull();
  expect(container.querySelector('#partners')).toBeNull();
});

test('diafon ve kamera hizmetleri listelenir', () => {
  render(<App />);
  expect(screen.getAllByText('Görüntülü Diafon Sistemleri').length).toBeGreaterThan(0);
  expect(screen.getAllByText('Kamera Sistemleri').length).toBeGreaterThan(0);
});
