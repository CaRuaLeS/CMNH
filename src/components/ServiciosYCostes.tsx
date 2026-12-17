import { Cazador, SesionCaza } from '../types';
import { formatearEuros } from '../services/ticket';
import { calcularPendienteDespiece } from '../services/calculations';
import { claseCampoTabla } from './tamanoTabla';

interface ServiciosYCostesProps {
  sesion: SesionCaza;
  onActualizarCazadores: (cazadores: Cazador[]) => void;
  /** Mismo tamaño que la tabla de Manos (Ajustes). */
  tamanoTabla: number;
  /** Perdices del tapete (conteo físico, o lo contabilizado si no hay conteo). */
  totalTapete: number;
}

export function ServiciosYCostes({
  sesion,
  onActualizarCazadores,
  tamanoTabla,
  totalTapete,
}: ServiciosYCostesProps) {
  const { cazadores, ajustes } = sesion;

  // Totales de despiece
  const totalDesplumadas = cazadores.reduce((acc, c) => acc + (c.desplumadas || 0), 0);
  const totalVacio = cazadores.reduce((acc, c) => acc + (c.envasadasVacio || 0), 0);
  const pendiente = calcularPendienteDespiece(totalTapete, cazadores);

  let contador;
  if (totalTapete <= 0) {
    contador = (
      <p class="text-sm font-semibold text-slate-600">
        Pon el conteo del tapete en Manos para ver cuántas quedan.
      </p>
    );
  } else if (pendiente > 0) {
    contador = (
      <p class="text-base font-semibold text-slate-900">
        Quedan <span class="text-2xl font-extrabold">{pendiente}</span> sin tocar
        <span class="block text-xs text-slate-600">de {totalTapete} en el tapete</span>
      </p>
    );
  } else if (pendiente === 0) {
    contador = (
      <p class="text-base font-bold text-perdiz-800">
        Todo repartido
        <span class="block text-xs font-semibold text-slate-600">{totalTapete} de {totalTapete} en el tapete</span>
      </p>
    );
  } else {
    contador = (
      <p class="text-base font-semibold text-red-700">
        <span class="text-2xl font-extrabold">{-pendiente}</span> de más sobre el tapete
        <span class="block text-xs text-slate-600">hay {totalTapete} en el tapete</span>
      </p>
    );
  }

  const handleCambioCampo = (
    cazadorId: string,
    campo: 'desplumadas' | 'envasadasVacio',
    valor: number
  ) => {
    const actualizados = cazadores.map((c) => {
      if (c.id === cazadorId) {
        return { ...c, [campo]: Math.max(0, valor) };
      }
      return c;
    });
    onActualizarCazadores(actualizados);
  };

  const campo = (cazador: Cazador, nombre: 'desplumadas' | 'envasadasVacio', texto: string, color: string) => (
    <input
      type="number"
      inputMode="numeric"
      min="0"
      aria-label={`${cazador.nombre}, ${texto}`}
      value={cazador[nombre] || ''}
      placeholder="0"
      onFocus={(e) => (e.target as HTMLInputElement).select()}
      onInput={(e) => {
        const val = parseInt((e.target as HTMLInputElement).value, 10);
        handleCambioCampo(cazador.id, nombre, isNaN(val) ? 0 : val);
      }}
      class={`${claseCampoTabla(tamanoTabla)} ${color}`}
    />
  );

  return (
    <div class="space-y-3 mb-6">
      {/* RESUMEN GLOBAL DE DESPIECE */}
      <section class="tarjeta p-3 grid grid-cols-2 gap-2" aria-label="Resumen de despiece">
        <div>
          <span class="etiqueta block">Peladas</span>
          <span class="block text-3xl font-extrabold text-amber-700 leading-tight">{totalDesplumadas}</span>
          <span class="block text-xs text-slate-600 whitespace-nowrap">a {formatearEuros(ajustes.precioDesplumado)}</span>
        </div>
        <div>
          <span class="etiqueta block">Peladas + vacío</span>
          <span class="block text-3xl font-extrabold text-sky-700 leading-tight">{totalVacio}</span>
          <span class="block text-xs text-slate-600 whitespace-nowrap">a {formatearEuros(ajustes.precioVacio)}</span>
        </div>
        <div class="col-span-2 mt-1 pt-3 border-t border-slate-200" role="status" aria-live="polite">
          {contador}
        </div>
      </section>

      {/* Tabla de asignación individual de servicios de despiece */}
      <section class="tarjeta p-2" aria-label="Despiece por cazador">
        {cazadores.length === 0 ? (
          <p class="p-6 text-center text-base text-slate-600">
            Añade cazadores en la pestaña Manos para registrar despieces.
          </p>
        ) : (
          <div class="overflow-x-auto">
          <table class="w-full border-separate border-spacing-0 tabular-nums">
            <thead>
              <tr>
                <th scope="col" class="p-1 pb-2 text-left text-xs font-bold text-slate-600">Cazador</th>
                <th scope="col" class="p-1 pb-2 text-center text-xs font-bold text-amber-700">Pel.</th>
                <th scope="col" class="p-1 pb-2 text-center text-xs font-bold text-sky-700">+ Vacío</th>
                <th scope="col" class="p-1 pb-2 text-right text-xs font-bold text-slate-900">Importe</th>
              </tr>
            </thead>
            <tbody>
              {cazadores.map((cazador) => {
                const subtotalDespiece =
                  (cazador.desplumadas || 0) * ajustes.precioDesplumado +
                  (cazador.envasadasVacio || 0) * ajustes.precioVacio;

                return (
                  <tr key={cazador.id}>
                    <th scope="row" class="p-1 border-t border-slate-200 text-left text-base font-semibold text-slate-900 max-w-[6.5rem] truncate">
                      {cazador.nombre}
                    </th>
                    <td class="p-0.5 py-1 border-t border-slate-200 text-center">
                      {campo(cazador, 'desplumadas', 'peladas', 'text-amber-700')}
                    </td>
                    <td class="p-0.5 py-1 border-t border-slate-200 text-center">
                      {campo(cazador, 'envasadasVacio', 'peladas y al vacío', 'text-sky-700')}
                    </td>
                    <td class="p-1 border-t border-slate-200 text-right text-base font-bold text-slate-900 whitespace-nowrap">
                      {formatearEuros(subtotalDespiece)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row" class="p-1 pt-3 border-t-2 border-slate-900 text-left text-sm font-extrabold">Total</th>
                <td class="p-1 pt-3 border-t-2 border-slate-900 text-center text-lg font-extrabold text-amber-700">{totalDesplumadas}</td>
                <td class="p-1 pt-3 border-t-2 border-slate-900 text-center text-lg font-extrabold text-sky-700">{totalVacio}</td>
                <td class="p-1 pt-3 border-t-2 border-slate-900 text-right text-lg font-extrabold text-perdiz-800 whitespace-nowrap">
                  {formatearEuros(totalDesplumadas * ajustes.precioDesplumado + totalVacio * ajustes.precioVacio)}
                </td>
              </tr>
            </tfoot>
          </table>
          </div>
        )}
      </section>
    </div>
  );
}
