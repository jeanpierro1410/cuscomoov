import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends Component<Props, State> {
  declare props: Props;
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <div className="flex flex-col items-center justify-center p-8 text-center min-h-[300px]">
          <AlertTriangle className="w-10 h-10 text-red-400 mb-3" />
          <h2 className="text-sm font-bold text-slate-200 mb-1">Error en el componente</h2>
          <p className="text-xs text-slate-500 max-w-md">
            {this.state.error?.message || 'Ocurrió un error inesperado.'}
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}
