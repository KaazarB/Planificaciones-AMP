import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import { ErrorAviso, MENSAJE_GENERICO } from '../domain/errores';

import { mensajeError } from './cuenta';

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
});

test('un ErrorAviso se muestra tal cual, porque ya está pensado para la persona', () => {
  expect(mensajeError(new ErrorAviso('Falta «bloque.numero».'))).toBe('Falta «bloque.numero».');
});

test('un error técnico no llega a la pantalla: se muestra el aviso general y el detalle queda en consola', () => {
  const tecnico = new Error('JWT malformed: token eyJhbGciOi');
  expect(mensajeError(tecnico)).toBe(MENSAJE_GENERICO);
  expect(console.error).toHaveBeenCalledWith(expect.any(String), tecnico);
});

test('los errores de conexión y de cuenta conservan su mensaje claro', () => {
  expect(mensajeError(new Error('Failed to fetch'))).toBe('Sin conexión. Revisa tu internet e intenta de nuevo.');
  expect(mensajeError(new Error('Invalid login credentials'))).toBe('Correo o clave incorrectos.');
});
