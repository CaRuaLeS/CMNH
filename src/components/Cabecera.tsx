export type Pestana = 'matriz' | 'servicios' | 'liquidacion';

const TITULOS: Record<Pestana, string> = {
  matriz: 'Manos',
  servicios: 'Despiece',
  liquidacion: 'Cuentas',
};

interface CabeceraProps {
  pestanaActiva: Pestana;
  fecha: string;
  totalCazadores: number;
  /** Dato clave de la pestaña activa (manos, importe de despiece o total de la jornada). */
  resumen: string;
}

// Formatear fecha a formato español legible (ej. 6 sep 2026)
function formatearFecha(fechaIso: string): string {
  const [year, month, day] = fechaIso.split('-').map(Number);
  if (!year || !month || !day) return fechaIso;
  return new Date(year, month - 1, day).toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function Cabecera({ pestanaActiva, fecha, totalCazadores, resumen }: CabeceraProps) {
  return (
    <header class="sticky top-0 z-30 bg-white border-b-2 border-perdiz-700 pt-[env(safe-area-inset-top)]">
      <div class="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
        <div class="min-w-0">
          <h1 class="text-2xl font-extrabold text-slate-900 leading-tight">
            {TITULOS[pestanaActiva]}
          </h1>
          <p class="text-sm text-slate-600">
            {formatearFecha(fecha)} · {totalCazadores}{' '}
            {totalCazadores === 1 ? 'cazador' : 'cazadores'}
          </p>
        </div>
        <span class="shrink-0 text-sm font-bold text-perdiz-800 bg-perdiz-100 rounded-full px-3 py-1.5 tabular-nums whitespace-nowrap">
          {resumen}
        </span>
      </div>
    </header>
  );
}
