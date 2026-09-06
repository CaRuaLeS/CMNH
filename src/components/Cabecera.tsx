export type Pestana = 'matriz' | 'servicios' | 'liquidacion';

interface CabeceraProps {
  pestanaActiva: Pestana;
  onCambiarPestana: (pestana: Pestana) => void;
  fecha: string;
  totalCazadores: number;
  onAbrirAjustes: () => void;
}

export function Cabecera({
  pestanaActiva,
  onCambiarPestana,
  fecha,
  totalCazadores,
  onAbrirAjustes,
}: CabeceraProps) {
  // Formatear fecha a formato español legible (ej. 6 sep 2026)
  const formatearFecha = (fechaIso: string) => {
    try {
      const [year, month, day] = fechaIso.split('-').map(Number);
      if (!year || !month || !day) return fechaIso;
      const d = new Date(year, month - 1, day);
      return d.toLocaleDateString('es-ES', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return fechaIso;
    }
  };

  return (
    <header class="sticky top-0 z-30 bg-slate-900/95 backdrop-blur border-b border-slate-800 shadow-md">
      {/* Barra superior con título, fecha y ajustes */}
      <div class="max-w-6xl mx-auto px-3 py-2 flex items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <div class="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center font-bold text-white shadow">
            🎯
          </div>
          <div>
            <h1 class="text-base font-bold text-white leading-none flex items-center gap-2">
              CMNH
              <span class="text-xs font-medium px-2 py-0.5 rounded-full bg-slate-800 text-emerald-400 border border-slate-700">
                {totalCazadores} {totalCazadores === 1 ? 'cazador' : 'cazadores'}
              </span>
            </h1>
            <p class="text-xs text-slate-400 mt-0.5">{formatearFecha(fecha)}</p>
          </div>
        </div>

        {/* Botón de Ajustes */}
        <button
          type="button"
          onClick={onAbrirAjustes}
          class="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 border border-slate-700 transition flex items-center justify-center"
          title="Ajustes de Precios y Cazadores"
          aria-label="Ajustes"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
            />
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
        </button>
      </div>

      {/* Selector de pestañas táctiles móviles */}
      <nav class="max-w-6xl mx-auto px-2 flex gap-1 border-t border-slate-800/80">
        <button
          type="button"
          onClick={() => onCambiarPestana('matriz')}
          class={`flex-1 py-2.5 text-xs sm:text-sm font-semibold transition border-b-2 flex items-center justify-center gap-1.5 ${
            pestanaActiva === 'matriz'
              ? 'border-emerald-500 text-emerald-400 bg-slate-800/50'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <span>📋</span>
          <span>Pizarra de Manos</span>
        </button>

        <button
          type="button"
          onClick={() => onCambiarPestana('servicios')}
          class={`flex-1 py-2.5 text-xs sm:text-sm font-semibold transition border-b-2 flex items-center justify-center gap-1.5 ${
            pestanaActiva === 'servicios'
              ? 'border-emerald-500 text-emerald-400 bg-slate-800/50'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <span>⚖️</span>
          <span>Despiece y Costes</span>
        </button>

        <button
          type="button"
          onClick={() => onCambiarPestana('liquidacion')}
          class={`flex-1 py-2.5 text-xs sm:text-sm font-semibold transition border-b-2 flex items-center justify-center gap-1.5 ${
            pestanaActiva === 'liquidacion'
              ? 'border-emerald-500 text-emerald-400 bg-slate-800/50'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <span>💶</span>
          <span>Liquidación</span>
        </button>
      </nav>
    </header>
  );
}
