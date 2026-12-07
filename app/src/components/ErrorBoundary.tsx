// Si una pantalla falla al dibujarse, la app no se queda en blanco: se muestra un aviso general.
// El detalle técnico no se le muestra a la persona; queda en la consola para depurar.

import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface Estado {
  fallo: boolean;
}

export default class ErrorBoundary extends Component<Props, Estado> {
  state: Estado = { fallo: false };

  static getDerivedStateFromError(): Estado {
    return { fallo: true };
  }

  componentDidCatch(error: unknown, info: ErrorInfo): void {
    console.error('[Planilla] Error al dibujar una pantalla:', error, info.componentStack);
  }

  private reintentar = (): void => {
    this.setState({ fallo: false });
  };

  render(): ReactNode {
    if (!this.state.fallo) return this.props.children;
    return (
      <div className="pantalla-error" role="alert">
        <h1>Algo salió mal</h1>
        <p>No pudimos mostrar esta pantalla. Intenta de nuevo; si vuelve a pasar, avísale a tu coach.</p>
        <button className="boton" onClick={this.reintentar}>
          Reintentar
        </button>
        <button className="boton secundario" onClick={() => window.location.reload()}>
          Recargar la app
        </button>
      </div>
    );
  }
}
