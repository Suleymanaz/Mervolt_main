import { render, screen } from '@testing-library/react';
import App from './App';

beforeEach(() => {
  window.history.pushState({}, '', '/?admin=true');
});

test('site açılır ve yönetim paneli sunmaz', () => {
  const { container } = render(<App />);
  expect(screen.getByLabelText('Adınız Soyadınız')).toBeInTheDocument();
  expect(container.querySelector('input[type="password"]')).toBeNull();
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
