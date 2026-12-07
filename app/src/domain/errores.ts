// Errores que la persona sí debe leer: su texto ya está en español y no trae detalles técnicos.
// Cualquier otro error se muestra como un aviso general (ver mensajeError en services/cuenta.ts).

export class ErrorAviso extends Error {
  constructor(mensaje: string) {
    super(mensaje);
    this.name = 'ErrorAviso';
  }
}

export const MENSAJE_GENERICO = 'Algo salió mal. Intenta de nuevo en un momento.';
