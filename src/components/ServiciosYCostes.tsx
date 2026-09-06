import { Cazador, SesionCaza } from '../types';
import {
  calcularCuotaSecretariosPorCazador,
  calcularCuotaBotePorCazador,
} from '../services/calculations';

interface ServiciosYCostesProps {
  sesion: SesionCaza;
  onActualizarCazadores: (cazadores: Cazador[]) => void;
  onActualizarNumeroSecretarios: (num: number) => void;
  onActualizarTarifaSecretario: (tarifa: number) => void;
  onActualizarBotePropinas: (bote: number) => void;
}

export function ServiciosYCostes({
  sesion,
  onActualizarCazadores,
  onActualizarNumeroSecretarios,
  onActualizarTarifaSecretario,
  onActualizarBotePropinas,
}: ServiciosYCostesProps) {
  const { cazadores, ajustes, numeroSecretarios, botePropinasTotal } = sesion;
  const tarifaSecretario =
    sesion.tarifaSecretarioPersonalizada ?? ajustes.tarifaSecretarioDia;

  const totalCazadores = cazadores.length;

  const cuotaSecretarios = calcularCuotaSecretariosPorCazador(
    numeroSecretarios,
    tarifaSecretario,
    totalCazadores
  );

  const cuotaBote = calcularCuotaBotePorCazador(
    botePropinasTotal,
    totalCazadores
  );

  // Totales de despiece y conejos
  const totalConejos = cazadores.reduce((acc, c) => acc + (c.conejos || 0), 0);
  const totalDesplumadas = cazadores.reduce((acc, c) => acc + (c.desplumadas || 0), 0);
  const totalVacio = cazadores.reduce((acc, c) => acc + (c.envasadasVacio || 0), 0);

  const handleCambioCampo = (
    cazadorId: string,
    campo: 'conejos' | 'desplumadas' | 'envasadasVacio',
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

  return (
    <div class="space-y-4 mb-6">
      {/* TARJETAS DE COSTES COMPARTIDOS: SECRETARIOS Y PROPINAS */}
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Tarjeta de Secretarios */}
        <div class="bg-slate-900 border border-slate-800 rounded-xl p-3 sm:p-4 shadow-lg">
          <div class="flex items-center justify-between gap-2 pb-2 border-b border-slate-800">
            <div class="flex items-center gap-2">
              <span class="text-xl">👥</span>
              <div>
                <h3 class="text-sm sm:text-base font-bold text-white">
                  Equipo de Secretarios
                </h3>
                <p class="text-[11px] text-slate-400">
                  Coste total prorrateado a partes iguales entre cazadores.
                </p>
              </div>
            </div>
            <span class="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
              {cuotaSecretarios.toFixed(2)} € / cazador
            </span>
          </div>

          <div class="grid grid-cols-2 gap-3 mt-3">
            <div>
              <label for="input-secretarios" class="text-xs text-slate-400 block mb-1">
                Nº Secretarios asistentes:
              </label>
              <input
                id="input-secretarios"
                type="number"
                min="0"
                value={numeroSecretarios || ''}
                placeholder="0"
                onFocus={(e) => (e.target as HTMLInputElement).select()}
                onInput={(e) => {
                  const val = parseInt((e.target as HTMLInputElement).value, 10);
                  onActualizarNumeroSecretarios(isNaN(val) ? 0 : Math.max(0, val));
                }}
                class="w-full text-center text-lg font-bold bg-slate-950 text-white border border-slate-700 rounded-lg py-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label for="input-tarifa-secretario" class="text-xs text-slate-400 block mb-1">
                Tarifa día / secretario:
              </label>
              <div class="relative">
                <input
                  id="input-tarifa-secretario"
                  type="number"
                  step="0.5"
                  min="0"
                  value={tarifaSecretario}
                  onFocus={(e) => (e.target as HTMLInputElement).select()}
                  onInput={(e) => {
                    const val = parseFloat((e.target as HTMLInputElement).value);
                    onActualizarTarifaSecretario(isNaN(val) ? 0 : Math.max(0, val));
                  }}
                  class="w-full text-center text-lg font-bold bg-slate-950 text-white border border-slate-700 rounded-lg py-1.5 pr-6 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <span class="absolute right-2 top-2 text-xs text-slate-500">€</span>
              </div>
            </div>
          </div>

          <div class="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
            <span>
              Total a pagar a cuadrilla ({numeroSecretarios} secretarios):
            </span>
            <span class="font-bold text-slate-200 text-sm">
              {(numeroSecretarios * tarifaSecretario).toFixed(2)} €
            </span>
          </div>
        </div>

        {/* Tarjeta de Bote de Propinas */}
        <div class="bg-slate-900 border border-slate-800 rounded-xl p-3 sm:p-4 shadow-lg">
          <div class="flex items-center justify-between gap-2 pb-2 border-b border-slate-800">
            <div class="flex items-center gap-2">
              <span class="text-xl">💰</span>
              <div>
                <h3 class="text-sm sm:text-base font-bold text-white">
                  Bote de Propinas
                </h3>
                <p class="text-[11px] text-slate-400">
                  Importe conjunto dividido equitativamente entre los cazadores.
                </p>
              </div>
            </div>
            <span class="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
              {cuotaBote.toFixed(2)} € / cazador
            </span>
          </div>

          <div class="mt-3">
            <label for="input-bote" class="text-xs text-slate-400 block mb-1">
              Importe Total del Bote de la Jornada:
            </label>
            <div class="relative">
              <input
                id="input-bote"
                type="number"
                step="0.5"
                min="0"
                value={botePropinasTotal || ''}
                placeholder="0.00"
                onFocus={(e) => (e.target as HTMLInputElement).select()}
                onInput={(e) => {
                  const val = parseFloat((e.target as HTMLInputElement).value);
                  onActualizarBotePropinas(isNaN(val) ? 0 : Math.max(0, val));
                }}
                class="w-full text-center text-xl font-black bg-slate-950 text-emerald-400 border border-slate-700 rounded-lg py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <span class="absolute right-3 top-2.5 text-sm font-bold text-slate-500">€</span>
            </div>
          </div>

          <div class="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
            <span>Reparto por cazador ({totalCazadores} cazadores):</span>
            <span class="font-bold text-emerald-400 text-sm">
              {cuotaBote.toFixed(2)} € (redondeado a 0,50 €)
            </span>
          </div>
        </div>
      </div>

      {/* RESUMEN GLOBAL DE DESPIECE Y CONEJOS */}
      <div class="bg-slate-900 border border-slate-800 rounded-xl p-3 sm:p-4 shadow-lg">
        <div class="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <h3 class="text-sm sm:text-base font-bold text-white flex items-center gap-2">
              <span>🍗</span> Servicios de Despiece y Conejos por Cazador
            </h3>
            <p class="text-xs text-slate-400 mt-0.5">
              Tarifas vigentes: Desplumado ({ajustes.precioDesplumado.toFixed(2)} €) | Vacío ({ajustes.precioVacio.toFixed(2)} €) | Conejo ({ajustes.precioConejo.toFixed(2)} €)
            </p>
          </div>

          <div class="hidden sm:flex items-center gap-3 text-xs">
            <div class="bg-slate-950 px-2.5 py-1 rounded border border-slate-800">
              <span class="text-slate-400">Total Desplumadas: </span>
              <span class="font-bold text-amber-400">{totalDesplumadas}</span>
            </div>
            <div class="bg-slate-950 px-2.5 py-1 rounded border border-slate-800">
              <span class="text-slate-400">Total Vacío: </span>
              <span class="font-bold text-sky-400">{totalVacio}</span>
            </div>
          </div>
        </div>

        {/* Tabla de asignación individual de servicios y conejos */}
        <div class="overflow-x-auto mt-3 rounded-lg border border-slate-800">
          <table class="w-full text-left border-collapse min-w-[550px]">
            <thead>
              <tr class="bg-slate-950/80 text-slate-400 text-xs uppercase tracking-wider border-b border-slate-800">
                <th class="p-3 sticky left-0 bg-slate-950 z-10 w-44">Cazador</th>
                <th class="p-3 text-center min-w-[100px]">Conejos</th>
                <th class="p-3 text-center min-w-[120px]">Solo Desplumado</th>
                <th class="p-3 text-center min-w-[130px]">Desplumado + Vacío</th>
                <th class="p-3 text-center min-w-[100px] text-emerald-400">Subtotal</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/60 text-sm">
              {cazadores.length === 0 ? (
                <tr>
                  <td colSpan={5} class="p-6 text-center text-slate-500 italic">
                    Añade cazadores en la Pizarra de Manos para registrar despieces.
                  </td>
                </tr>
              ) : (
                cazadores.map((cazador) => {
                  const subtotalDespiece =
                    (cazador.desplumadas || 0) * ajustes.precioDesplumado +
                    (cazador.envasadasVacio || 0) * ajustes.precioVacio;
                  const subtotalConejos = (cazador.conejos || 0) * ajustes.precioConejo;
                  const subtotalExtras = subtotalDespiece + subtotalConejos;

                  return (
                    <tr key={cazador.id} class="hover:bg-slate-800/40 transition">
                      <td class="p-2.5 font-medium text-white sticky left-0 bg-slate-900 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.5)] truncate max-w-[160px]">
                        {cazador.nombre}
                      </td>

                      <td class="p-1.5 text-center">
                        <input
                          type="number"
                          min="0"
                          value={cazador.conejos || ''}
                          placeholder="0"
                          onFocus={(e) => (e.target as HTMLInputElement).select()}
                          onInput={(e) => {
                            const val = parseInt((e.target as HTMLInputElement).value, 10);
                            handleCambioCampo(cazador.id, 'conejos', isNaN(val) ? 0 : val);
                          }}
                          class="w-16 h-11 text-center font-bold text-base bg-slate-950 text-white border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </td>

                      <td class="p-1.5 text-center">
                        <input
                          type="number"
                          min="0"
                          value={cazador.desplumadas || ''}
                          placeholder="0"
                          onFocus={(e) => (e.target as HTMLInputElement).select()}
                          onInput={(e) => {
                            const val = parseInt((e.target as HTMLInputElement).value, 10);
                            handleCambioCampo(cazador.id, 'desplumadas', isNaN(val) ? 0 : val);
                          }}
                          class="w-16 h-11 text-center font-bold text-base bg-slate-950 text-amber-300 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400"
                        />
                      </td>

                      <td class="p-1.5 text-center">
                        <input
                          type="number"
                          min="0"
                          value={cazador.envasadasVacio || ''}
                          placeholder="0"
                          onFocus={(e) => (e.target as HTMLInputElement).select()}
                          onInput={(e) => {
                            const val = parseInt((e.target as HTMLInputElement).value, 10);
                            handleCambioCampo(cazador.id, 'envasadasVacio', isNaN(val) ? 0 : val);
                          }}
                          class="w-16 h-11 text-center font-bold text-base bg-slate-950 text-sky-300 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-400"
                        />
                      </td>

                      <td class="p-2.5 text-center font-bold text-emerald-400">
                        {subtotalExtras.toFixed(2)} €
                      </td>
                    </tr>
                  );
                })
              )}

              {/* Fila de Totales de la Cocina / Despiece */}
              {cazadores.length > 0 && (
                <tr class="bg-slate-950 font-bold border-t-2 border-slate-700 text-xs uppercase tracking-wider">
                  <td class="p-3 sticky left-0 bg-slate-950 text-slate-300 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.5)]">
                    Totales Jornada
                  </td>
                  <td class="p-3 text-center text-white text-sm">
                    {totalConejos} conejos
                  </td>
                  <td class="p-3 text-center text-amber-400 text-sm">
                    {totalDesplumadas} aves
                  </td>
                  <td class="p-3 text-center text-sky-400 text-sm">
                    {totalVacio} aves
                  </td>
                  <td class="p-3 text-center text-emerald-400 text-base">
                    {(
                      totalConejos * ajustes.precioConejo +
                      totalDesplumadas * ajustes.precioDesplumado +
                      totalVacio * ajustes.precioVacio
                    ).toFixed(2)}{' '}
                    €
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
