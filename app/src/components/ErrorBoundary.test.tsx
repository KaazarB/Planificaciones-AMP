import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import ErrorBoundary from './ErrorBoundary';

function Roto(): never {
  throw new Error('detalle-tecnico-fila-42');
}

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
});

test('si una pantalla falla, muestra un aviso general y no revela el detalle técnico', () => {
  render(
    <ErrorBoundary>
      <Roto />
    </ErrorBoundary>,
  );
  expect(screen.getByRole('alert')).toHaveTextContent('Algo salió mal');
  expect(document.body.textContent).not.toContain('detalle-tecnico-fila-42');
});

test('sin error, muestra la pantalla normal', () => {
  render(
    <ErrorBoundary>
      <p>Hola</p>
    </ErrorBoundary>,
  );
  expect(screen.getByText('Hola')).toBeInTheDocument();
});
