import { useState } from 'preact/hooks';
import {
  SesionCaza,
  ConciliacionTapete,
  LiquidacionCazador,
  CierreEmpresa,
  MetodoPago,
  Cazador,
} from '../types';
import {
  calcularLiquidacionCazador,
  calcularCierreEmpresa,
  calcularCuotaSecretariosPorCazador,
  calcularCuotaBotePorCazador,
} from '../services/calculations';
import { exportarSesionACSV } from '../services/export';

interface LiquidacionViewProps {
  sesion: SesionCaza;
  conciliacion: ConciliacionTapete;
  onActualizarCazadores: (cazadores: Cazador[]) => void;
  onActualizarNumeroSecretarios: (num: number) => void;
  onActualizarTarifaSecretario: (tarifa: number) => void;
  onActualizarBotePropinas: (bote: number) => void;
}

export function LiquidacionView({
  sesion,
  conciliacion,
  onActualizarCazadores,
  onActualizarNumeroSecretarios,
  onActualizarTarifaSecretario,
  onActualizarBotePropinas,
}: LiquidacionViewProps) {
  const [subVista, setSubVista] = useState<'cazadores' | 'empresa'>('cazadores');
  const [abiertos, setAbiertos] = useState<Record<string, boolean>>({});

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

  // Calcular todas las liquidaciones individuales
  const liquidaciones: LiquidacionCazador[] = sesion.cazadores.map((c) =>
    calcularLiquidacionCazador(c, sesion, conciliacion)
  );

  // Calcular el cierre general de la empresa
  const cierre: CierreEmpresa = calcularCierreEmpresa(sesion, liquidaciones);

  const toggleAbierto = (cazadorId: string) => {
    setAbiertos((prev) => ({ ...prev, [cazadorId]: !prev[cazadorId] }));
  };

  const handleCambiarPago = (cazadorId: string, pagado: boolean) => {
    const actualizados = sesion.cazadores.map((c) =>
      c.id === cazadorId ? { ...c, pagado } : c
    );
    onActualizarCazadores(actualizados);
  };

  const handleCambiarMetodo = (cazadorId: string, metodoPago: MetodoPago) => {
    const actualizados = sesion.cazadores.map((c) =>
      c.id === cazadorId ? { ...c, metodoPago } : c
    );
    onActualizarCazadores(actualizados);
  };

  const handleExportar = () => {
    exportarSesionACSV(sesion, liquidaciones, cierre);
  };

  return (
    <div class="space-y-4 mb-6">
      {/* GESTIÓN DE FONDOS COMPARTIDOS: SECRETARIOS Y PROPINAS */}
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Secretarios */}
        <div class="bg-slate-900 border border-slate-800 rounded-xl p-3 sm:p-4 shadow-sm">
          <div class="flex items-center justify-between gap-2 pb-2 border-b border-slate-800">
            <div>
              <h3 class="text-xs sm:text-sm font-semibold text-white uppercase tracking-wider">
                Secretarios
              </h3>
              <p class="text-[11px] text-slate-400">
                Coste total prorrateado entre cazadores.
              </p>
            </div>
            <span class="text-xs font-semibold px-2 py-0.5 rounded bg-slate-800 text-emerald-400 border border-slate-700">
              {cuotaSecretarios.toFixed(2)} € / cazador
            </span>
          </div>

          <div class="grid grid-cols-2 gap-3 mt-3">
            <div>
              <label for="input-liq-secretarios" class="text-xs text-slate-400 block mb-1">
                Nº Secretarios:
              </label>
              <input
                id="input-liq-secretarios"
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
              <label for="input-liq-tarifa-secretario" class="text-xs text-slate-400 block mb-1">
                Tarifa día / secretario:
              </label>
              <div class="relative">
                <input
                  id="input-liq-tarifa-secretario"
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

          <div class="mt-3 pt-2 border-t border-slate-800 text-xs text-slate-400 flex items-center justify-between">
            <span>Ingreso total secretarios:</span>
            <span class="font-semibold text-slate-200">
              {(numeroSecretarios * tarifaSecretario).toFixed(2)} €
            </span>
          </div>
        </div>

        {/* Bote Propinas */}
        <div class="bg-slate-900 border border-slate-800 rounded-xl p-3 sm:p-4 shadow-sm">
          <div class="flex items-center justify-between gap-2 pb-2 border-b border-slate-800">
            <div>
              <h3 class="text-xs sm:text-sm font-semibold text-white uppercase tracking-wider">
                Bote de Propinas
              </h3>
              <p class="text-[11px] text-slate-400">
                Prorrateado equitativamente entre los cazadores.
              </p>
            </div>
            <span class="text-xs font-semibold px-2 py-0.5 rounded bg-slate-800 text-emerald-400 border border-slate-700">
              {cuotaBote.toFixed(2)} € / cazador
            </span>
          </div>

          <div class="mt-3">
            <label for="input-liq-bote" class="text-xs text-slate-400 block mb-1">
              Importe total bote jornada:
            </label>
            <div class="relative">
              <input
                id="input-liq-bote"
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
                class="w-full text-center text-lg font-bold bg-slate-950 text-emerald-400 border border-slate-700 rounded-lg py-1.5 pr-6 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <span class="absolute right-2.5 top-2 text-xs text-slate-500 font-bold">€</span>
            </div>
          </div>

          <div class="mt-3 pt-2 border-t border-slate-800 text-xs text-slate-400 flex items-center justify-between">
            <span>Reparto ({totalCazadores} cazadores):</span>
            <span class="font-semibold text-slate-200">
              {cuotaBote.toFixed(2)} € / cazador
            </span>
          </div>
        </div>
      </div>

      {/* Selector de sub-vista y botón de descarga CSV */}
      <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-900 border border-slate-800 p-2.5 rounded-xl shadow-sm">
        <div class="flex rounded-lg bg-slate-950 p-1 border border-slate-800">
          <button
            type="button"
            onClick={() => setSubVista('cazadores')}
            class={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition ${
              subVista === 'cazadores'
                ? 'bg-slate-800 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Cazadores ({sesion.cazadores.length})
          </button>
          <button
            type="button"
            onClick={() => setSubVista('empresa')}
            class={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition ${
              subVista === 'empresa'
                ? 'bg-slate-800 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Cierre Empresa
          </button>
        </div>

        <button
          type="button"
          onClick={handleExportar}
          class="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 font-medium text-xs sm:text-sm rounded-lg border border-slate-700 flex items-center justify-center transition"
        >
          Exportar CSV
        </button>
      </div>

      {/* VISTA 1: CUENTAS INDIVIDUALES POR CAZADOR (ACORDEÓN) */}
      {subVista === 'cazadores' && (
        <div class="space-y-2">
          {liquidaciones.length === 0 ? (
            <div class="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-slate-500 italic">
              No hay cazadores registrados para liquidar. Añádelos en la pestaña Manos.
            </div>
          ) : (
            liquidaciones.map((liq) => {
              const isOpen = !!abiertos[liq.cazadorId];

              return (
                <div
                  key={liq.cazadorId}
                  class={`bg-slate-900 border rounded-xl overflow-hidden transition shadow-sm ${
                    liq.pagado ? 'border-slate-700/80' : 'border-slate-800'
                  }`}
                >
                  {/* Fila plegable (Header del Acordeón) */}
                  <button
                    type="button"
                    onClick={() => toggleAbierto(liq.cazadorId)}
                    class="w-full p-3.5 sm:p-4 flex items-center justify-between gap-3 text-left hover:bg-slate-800/40 transition"
                    aria-expanded={isOpen}
                  >
                    <div class="flex items-center gap-2.5 min-w-0">
                      <span class="text-sm sm:text-base font-semibold text-white truncate">
                        {liq.nombre}
                      </span>
                      <span
                        class={`text-[11px] font-medium px-2 py-0.5 rounded ${
                          liq.pagado
                            ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800/80'
                            : 'bg-slate-800 text-slate-400 border border-slate-700'
                        }`}
                      >
                        {liq.pagado ? 'Pagado' : 'Pendiente'}
                      </span>
                    </div>

                    <div class="flex items-center gap-2.5 shrink-0">
                      <span class="text-base sm:text-lg font-bold text-emerald-400">
                        {liq.totalAPagar.toFixed(2)} €
                      </span>
                      <svg
                        class={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </button>

                  {/* Panel expandido con el desglose completo */}
                  {isOpen && (
                    <div class="px-3.5 pb-3.5 sm:px-4 sm:pb-4 pt-1 border-t border-slate-800/80 space-y-3 text-xs">
                      {/* Desglose de conceptos de la factura */}
                      <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1.5 py-2">
                        {/* Perdices cobradas */}
                        <div class="flex justify-between py-1 border-b border-slate-800/50">
                          <span class="text-slate-400">
                            Perdices cobradas ({liq.perdicesCobradas} × {sesion.ajustes.precioPerdiz.toFixed(2)} €):
                          </span>
                          <span class="font-semibold text-white">
                            {liq.importePerdicesCobradas.toFixed(2)} €
                          </span>
                        </div>

                        {/* Excedente de perdices del tapete */}
                        {liq.excedentePerdices > 0 && (
                          <div class="flex justify-between py-1 border-b border-slate-800/50">
                            <span class="text-amber-400">
                              Excedente tapete (+{liq.excedentePerdices.toFixed(2)} piezas):
                            </span>
                            <span class="font-semibold text-amber-300">
                              {liq.importeExcedentePerdices.toFixed(2)} €
                            </span>
                          </div>
                        )}

                        {/* Conejos */}
                        {liq.conejos > 0 && (
                          <div class="flex justify-between py-1 border-b border-slate-800/50">
                            <span class="text-slate-400">
                              Conejos ({liq.conejos} × {sesion.ajustes.precioConejo.toFixed(2)} €):
                            </span>
                            <span class="font-semibold text-white">
                              {liq.importeConejos.toFixed(2)} €
                            </span>
                          </div>
                        )}

                        {/* Despiece */}
                        {liq.desplumadas > 0 && (
                          <div class="flex justify-between py-1 border-b border-slate-800/50">
                            <span class="text-slate-400">
                              Solo desplumadas ({liq.desplumadas} × {sesion.ajustes.precioDesplumado.toFixed(2)} €):
                            </span>
                            <span class="font-semibold text-white">
                              {liq.importeDesplumadas.toFixed(2)} €
                            </span>
                          </div>
                        )}

                        {liq.envasadasVacio > 0 && (
                          <div class="flex justify-between py-1 border-b border-slate-800/50">
                            <span class="text-slate-400">
                              Desplumado + Vacío ({liq.envasadasVacio} × {sesion.ajustes.precioVacio.toFixed(2)} €):
                            </span>
                            <span class="font-semibold text-white">
                              {liq.importeEnvasadasVacio.toFixed(2)} €
                            </span>
                          </div>
                        )}

                        {/* Costes compartidos */}
                        <div class="flex justify-between py-1 border-b border-slate-800/50">
                          <span class="text-slate-400">
                            Secretarios (cuota compartida {sesion.numeroSecretarios} secretarios):
                          </span>
                          <span class="font-semibold text-white">
                            {liq.cuotaSecretarios.toFixed(2)} €
                          </span>
                        </div>

                        {liq.cuotaBotePropinas > 0 && (
                          <div class="flex justify-between py-1 border-b border-slate-800/50">
                            <span class="text-slate-400">Bote de Propinas (cuota compartida):</span>
                            <span class="font-semibold text-white">
                              {liq.cuotaBotePropinas.toFixed(2)} €
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Aclaración de perros */}
                      <div class="text-[11px] text-slate-400 py-1">
                        Perros: {liq.perdicesPerrosExcluidas} piezas cobradas en la jornada (no facturadas en tu cuenta).
                      </div>

                      {/* Acciones secundarias de cobro al pie del detalle */}
                      <div class="pt-2.5 border-t border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
                        <div class="flex items-center gap-2">
                          <label class="text-xs text-slate-400 font-medium">Método de pago:</label>
                          <select
                            value={liq.metodoPago}
                            onChange={(e) =>
                              handleCambiarMetodo(
                                liq.cazadorId,
                                (e.target as HTMLSelectElement).value as MetodoPago
                              )
                            }
                            class="bg-slate-950 text-xs font-medium text-slate-200 border border-slate-700 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                          >
                            <option value="efectivo">Efectivo</option>
                            <option value="tarjeta">Tarjeta</option>
                            <option value="transferencia">Transferencia</option>
                            <option value="pendiente">Pendiente</option>
                          </select>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleCambiarPago(liq.cazadorId, !liq.pagado)}
                          class={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                            liq.pagado
                              ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
                              : 'bg-slate-800 hover:bg-emerald-950/60 text-emerald-400 border border-emerald-800/80'
                          }`}
                        >
                          {liq.pagado ? 'Desmarcar Pago' : 'Marcar Pagado'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* VISTA 2: CIERRE GENERAL DE LA EMPRESA (P&L DEL ORGANIZADOR) */}
      {subVista === 'empresa' && (
        <div class="space-y-4">
          {/* Tarjeta de Beneficio Neto */}
          <div class="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm">
            <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <span class="text-xs font-medium text-slate-400 uppercase tracking-wider block">
                  Balance General de la Jornada
                </span>
                <h3 class="text-2xl sm:text-3xl font-black text-white mt-0.5">
                  {cierre.margenNetoEmpresa.toFixed(2)} €
                </h3>
                <p class="text-xs text-slate-400 mt-1">
                  Beneficio neto organizador (Caza + Despiece + Ingreso total secretarios).
                </p>
              </div>

              {/* Indicador de cobros */}
              <div class="bg-slate-950 p-3 rounded-lg border border-slate-800 text-right min-w-[160px]">
                <span class="text-xs text-slate-400 block">Progreso de Cobros:</span>
                <span class="text-sm font-semibold text-white">
                  {cierre.cazadoresPagados} de {cierre.totalCazadores} cazadores
                </span>
                <div class="w-full bg-slate-800 h-2 rounded-full mt-1.5 overflow-hidden">
                  <div
                    class="bg-emerald-500 h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${
                        cierre.totalCazadores > 0
                          ? (cierre.cazadoresPagados / cierre.totalCazadores) * 100
                          : 0
                      }%`,
                    }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          {/* Tabla Desglosada P&L */}
          <div class="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
            <div class="p-3.5 border-b border-slate-800 bg-slate-950/60">
              <h4 class="text-xs sm:text-sm font-semibold text-white uppercase tracking-wider">
                Desglose Financiero Ejecutivo
              </h4>
            </div>

            <div class="divide-y divide-slate-800/80 text-xs sm:text-sm">
              <div class="p-3 flex items-center justify-between">
                <div>
                  <span class="font-medium text-white block">Perdices Facturadas</span>
                  <span class="text-xs text-slate-400">
                    {cierre.totalPerdicesFacturadas} perdices a {sesion.ajustes.precioPerdiz.toFixed(2)} €
                  </span>
                </div>
                <span class="font-bold text-emerald-400">
                  +{cierre.ingresosPerdices.toFixed(2)} €
                </span>
              </div>

              <div class="p-3 flex items-center justify-between">
                <div>
                  <span class="font-medium text-white block">Conejos</span>
                  <span class="text-xs text-slate-400">
                    {cierre.totalConejos} conejos a {sesion.ajustes.precioConejo.toFixed(2)} €
                  </span>
                </div>
                <span class="font-bold text-emerald-400">
                  +{cierre.ingresosConejos.toFixed(2)} €
                </span>
              </div>

              <div class="p-3 flex items-center justify-between">
                <div>
                  <span class="font-medium text-white block">Servicios de Despiece</span>
                  <span class="text-xs text-slate-400">
                    {cierre.totalDesplumadas} desplumadas ({cierre.ingresosDesplumado.toFixed(2)} €) +{' '}
                    {cierre.totalEnvasadasVacio} al vacío ({cierre.ingresosVacio.toFixed(2)} €)
                  </span>
                </div>
                <span class="font-bold text-emerald-400">
                  +{cierre.ingresosTotalesServicios.toFixed(2)} €
                </span>
              </div>

              <div class="p-3 flex items-center justify-between">
                <div>
                  <span class="font-medium text-white block">Ingreso Total Secretarios</span>
                  <span class="text-xs text-slate-400">
                    {cierre.numeroSecretarios} secretarios a {cierre.tarifaSecretario.toFixed(2)} € / día
                  </span>
                </div>
                <span class="font-bold text-emerald-400">
                  +{cierre.ingresosSecretarios.toFixed(2)} €
                </span>
              </div>

              <div class="p-3 flex items-center justify-between bg-slate-950/40">
                <span class="font-semibold text-slate-300">Total Ingresos Facturados:</span>
                <span class="font-bold text-white">
                  {(
                    cierre.ingresosBrutosCaza +
                    cierre.ingresosTotalesServicios +
                    cierre.ingresosSecretarios
                  ).toFixed(2)}{' '}
                  €
                </span>
              </div>

              <div class="p-3 flex items-center justify-between text-slate-400">
                <div>
                  <span class="font-medium text-slate-300 block">Bote de Propinas Repartido</span>
                  <span class="text-xs text-slate-500">Recaudado y distribuido</span>
                </div>
                <span class="font-semibold text-white">
                  {cierre.totalBotePropinas.toFixed(2)} €
                </span>
              </div>

              <div class="p-4 flex items-center justify-between bg-slate-950/60 border-t-2 border-emerald-500/50">
                <span class="font-bold text-emerald-300 uppercase tracking-wider text-xs sm:text-sm">
                  Margen Neto Final Empresa:
                </span>
                <span class="font-black text-emerald-400 text-xl sm:text-2xl">
                  {cierre.margenNetoEmpresa.toFixed(2)} €
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
