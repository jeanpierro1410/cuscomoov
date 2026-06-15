import { ShieldAlert } from 'lucide-react';

interface NotFoundProps {
  onGoHome: () => void;
}

export default function NotFound({ onGoHome }: NotFoundProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-120px)] p-8 text-center animate-fade-in">
      <ShieldAlert className="w-14 h-14 text-slate-600 mb-4" />
      <h1 className="text-2xl font-bold text-slate-300 mb-2">Sección no encontrada</h1>
      <p className="text-sm text-slate-500 mb-6 max-w-md">
        El panel o vista solicitada no existe en el sistema CuscoMoov.
      </p>
      <button
        onClick={onGoHome}
        className="bg-[#0F6E56] text-[#9aedcf] px-5 py-2 rounded-lg text-xs uppercase font-bold tracking-wider hover:bg-teal-700 transition-colors"
      >
        Volver al Tablero
      </button>
    </div>
  );
}
