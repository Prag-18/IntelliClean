import { render, screen } from '@testing-library/react';
import App from './App';

test('renders IntelliClean heading', () => {
  render(<App />);
  const headingElement = screen.getByText(/IntelliClean/i);
  expect(headingElement).toBeInTheDocument();
});
