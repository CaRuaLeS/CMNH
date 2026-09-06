import { ConciliacionTapete } from '../types';

interface BannerConciliacionProps {
  conteoFisicoTapete: number;
  onCambiarConteoFisico: (valor: number) => void;
  conciliacion: ConciliacionTapete;
  totalCazadores: number;
}

export function BannerConciliacion({
  conteoFisicoTapete,
  onCambiarConteoFisico,
  conciliacion,
  totalCazadores,
}: BannerConciliacionProps) {
  const {
    totalPerdicesCazadores,
    totalPerdicesPerros,
    totalContabilizado,
    diferencia,
    excedentePorCazador,
  } = conciliacion;

  return (
    <div class="bg-slate-900 border border-slate-800 rounded-xl p-3 sm:p-4 shadow-lg mb-4">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <div class="flex items-center gap-2">
            <span class="text-xl">🎯</span>
            <h2 class="text-base sm:text-lg font-bold text-white">
              Conciliación del Tapete (Recuento Físico)
            </h2>
          </div>
          <p class="text-xs text-slate-400 mt-0.5">
            Compara las piezas recogidas en el tapete con las declaradas en las manos.
          </p>
        </div>

        {/* Input grande del conteo físico del tapete */}
        <div class="flex items-center gap-2 bg-slate-950 p-2 rounded-lg border border-amber-500/40">
          <label for="input-tapete" class="text-xs font-semibold text-amber-400 uppercase tracking-wider">
            Total Tapete:
          </label>
          <input
            id="input-tapete"
            type="number"
            min="0"
            value={conteoFisicoTapete || ''}
            placeholder="0"
            onFocus={(e) => (e.target as HTMLInputElement).select()}
            onInput={(e) => {
              const val = parseInt((e.target as HTMLInputElement).value, 10);
              onCambiarConteoFisico(isNaN(val) ? 0 : Math.max(0, val));
            }}
            class="w-20 sm:w-24 text-center text-xl font-black bg-slate-900 text-amber-300 border border-amber-500/50 rounded py-1 focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
        </div>
      </div>

      {/* Métricas en tiempo real */}
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3">
        <div class="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800">
          <span class="text-xs text-slate-400 block">Cazadores (Manos)</span>
          <span class="text-lg font-bold text-emerald-400">{totalPerdicesCazadores}</span>
          <span class="text-[10px] text-slate-500 block">perdices</span>
        </div>

        <div class="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800">
          <span class="text-xs text-slate-400 block">Perros (Cobros)</span>
          <span class="text-lg font-bold text-sky-400">{totalPerdicesPerros}</span>
          <span class="text-[10px] text-slate-500 block">no facturable</span>
        </div>

        <div class="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800">
          <span class="text-xs text-slate-400 block">Total Declarado</span>
          <span class="text-lg font-bold text-slate-200">{totalContabilizado}</span>
          <span class="text-[10px] text-slate-500 block">cazadores + perros</span>
        </div>

        <div
          class={`p-2.5 rounded-lg border flex flex-col justify-center ${
            diferencia > 0
              ? 'bg-amber-950/30 border-amber-500/50 text-amber-300'
              : diferencia < 0
              ? 'bg-slate-800/40 border-slate-700 text-slate-300'
              : 'bg-emerald-950/30 border-emerald-500/50 text-emerald-300'
          }`}
        >
          <span class="text-xs font-semibold block">
            {diferencia > 0
              ? 'Excedente Tapete'
              : diferencia < 0
              ? 'Diferencia'
              : 'Balance'}
          </span>
          <span class="text-lg font-black leading-tight">
            {diferencia > 0 ? `+${diferencia}` : diferencia}
          </span>
          <span class="text-[10px] opacity-90 block">
            {diferencia > 0
              ? totalCazadores > 0
                ? `+${excedentePorCazador.toFixed(2).replace('.00', '')} / cazador`
                : 'sin cazadores'
              : diferencia < 0
              ? 'piezas por cobrar'
              : 'cuadrado exacto'}
          </span>
        </div>
      </div>
    </div>
  );
}
