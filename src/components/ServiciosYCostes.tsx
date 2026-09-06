import { Cazador, SesionCaza } from '../types';

interface ServiciosYCostesProps {
  sesion: SesionCaza;
  onActualizarCazadores: (cazadores: Cazador[]) => void;
}

export function ServiciosYCostes({
  sesion,
  onActualizarCazadores,
}: ServiciosYCostesProps) {
  const { cazadores, ajustes } = sesion;

  // Totales de despiece
  const totalDesplumadas = cazadores.reduce((acc, c) => acc + (c.desplumadas || 0), 0);
  const totalVacio = cazadores.reduce((acc, c) => acc + (c.envasadasVacio || 0), 0);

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

  return (
    <div class="space-y-4 mb-6">
      {/* RESUMEN GLOBAL DE DESPIECE */}
      <div class="bg-slate-900 border border-slate-800 rounded-xl p-3 sm:p-4 shadow-lg">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <div>
            <h3 class="text-sm sm:text-base font-semibold text-white">
              Servicios de Despiece y Preparación
            </h3>
            <p class="text-xs text-slate-400 mt-0.5">
              Tarifas: Desplumado ({ajustes.precioDesplumado.toFixed(2)} €) | Desplumado + Vacío ({ajustes.precioVacio.toFixed(2)} €)
            </p>
          </div>

          <div class="flex items-center gap-2 text-xs self-start sm:self-auto">
            <div class="bg-slate-950 px-2.5 py-1 rounded border border-slate-800">
              <span class="text-slate-400">Total Desplumado: </span>
              <span class="font-bold text-amber-400">{totalDesplumadas}</span>
            </div>
            <div class="bg-slate-950 px-2.5 py-1 rounded border border-slate-800">
              <span class="text-slate-400">Total Vacío: </span>
              <span class="font-bold text-sky-400">{totalVacio}</span>
            </div>
          </div>
        </div>

        {/* Tabla de asignación individual de servicios de despiece */}
        <div class="overflow-x-auto mt-3 rounded-lg border border-slate-800">
          <table class="w-full text-left border-collapse min-w-[480px]">
            <thead>
              <tr class="bg-slate-950/80 text-slate-400 text-xs uppercase tracking-wider border-b border-slate-800">
                <th class="p-3 sticky left-0 bg-slate-950 z-10 w-44 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.5)]">
                  Cazador
                </th>
                <th class="p-3 text-center min-w-[130px]">Desplumado</th>
                <th class="p-3 text-center min-w-[140px]">Desplumado + Vacío</th>
                <th class="p-3 text-center min-w-[100px] text-emerald-400">Subtotal</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/60 text-sm">
              {cazadores.length === 0 ? (
                <tr>
                  <td colSpan={4} class="p-6 text-center text-slate-500 italic">
                    Añade cazadores en la pestaña Manos para registrar despieces.
                  </td>
                </tr>
              ) : (
                cazadores.map((cazador) => {
                  const subtotalDespiece =
                    (cazador.desplumadas || 0) * ajustes.precioDesplumado +
                    (cazador.envasadasVacio || 0) * ajustes.precioVacio;

                  return (
                    <tr key={cazador.id} class="hover:bg-slate-800/40 transition">
                      <td class="p-2.5 font-medium text-white sticky left-0 bg-slate-900 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.5)] truncate max-w-[160px]">
                        {cazador.nombre}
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
                          class="w-20 h-11 text-center font-bold text-base bg-slate-950 text-amber-300 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400"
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
                          class="w-20 h-11 text-center font-bold text-base bg-slate-950 text-sky-300 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-400"
                        />
                      </td>

                      <td class="p-2.5 text-center font-bold text-emerald-400">
                        {subtotalDespiece.toFixed(2)} €
                      </td>
                    </tr>
                  );
                })
              )}

              {/* Fila de Totales de Despiece */}
              {cazadores.length > 0 && (
                <tr class="bg-slate-950 font-bold border-t-2 border-slate-700 text-xs uppercase tracking-wider">
                  <td class="p-3 sticky left-0 bg-slate-950 text-slate-300 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.5)]">
                    Totales Jornada
                  </td>
                  <td class="p-3 text-center text-amber-400 text-sm">
                    {totalDesplumadas}
                  </td>
                  <td class="p-3 text-center text-sky-400 text-sm">
                    {totalVacio}
                  </td>
                  <td class="p-3 text-center text-emerald-400 text-base">
                    {(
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
