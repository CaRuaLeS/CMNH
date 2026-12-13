import { ConciliacionTapete } from '../types';
import { formatearPiezas } from '../services/ticket';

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

  const estado =
    diferencia > 0
      ? {
          caja: 'bg-amber-100 text-amber-900',
          titulo: 'Excedente',
          valor: `+${diferencia}`,
          detalle:
            totalCazadores > 0
              ? `+${formatearPiezas(excedentePorCazador)} por cazador`
              : 'sin cazadores',
        }
      : diferencia < 0
      ? { caja: 'bg-slate-100 text-slate-800', titulo: 'Diferencia', valor: `${diferencia}`, detalle: 'piezas por cobrar' }
      : { caja: 'bg-green-100 text-green-900', titulo: 'Balance', valor: '0', detalle: 'cuadrado exacto' };

  return (
    <section class="tarjeta p-3 mb-3 grid grid-cols-3 gap-2 items-start" aria-label="Conciliación del tapete">
      <div>
        <label for="input-tapete" class="etiqueta block">
          Tapete
        </label>
        <input
          id="input-tapete"
          type="number"
          inputMode="numeric"
          min="0"
          value={conteoFisicoTapete || ''}
          placeholder="0"
          onFocus={(e) => (e.target as HTMLInputElement).select()}
          onInput={(e) => {
            const val = parseInt((e.target as HTMLInputElement).value, 10);
            onCambiarConteoFisico(isNaN(val) ? 0 : Math.max(0, val));
          }}
          class="campo-num w-full mt-1 text-2xl font-extrabold text-amber-700 border-amber-400"
        />
      </div>

      <div>
        <span class="etiqueta block">Declarado</span>
        <span class="block text-3xl font-extrabold text-slate-900 leading-tight mt-1">{totalContabilizado}</span>
        <span class="block text-xs text-slate-600">
          {totalPerdicesCazadores} caz. + {totalPerdicesPerros} perros
        </span>
      </div>

      <div class={`rounded-xl px-2.5 py-1.5 ${estado.caja}`}>
        <span class="block text-xs font-bold">{estado.titulo}</span>
        <span class="block text-3xl font-extrabold leading-tight">{estado.valor}</span>
        <span class="block text-xs font-medium">{estado.detalle}</span>
      </div>
    </section>
  );
}
