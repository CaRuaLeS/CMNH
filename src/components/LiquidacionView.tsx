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
} from '../services/calculations';
import { exportarSesionACSV } from '../services/export';

interface LiquidacionViewProps {
  sesion: SesionCaza;
  conciliacion: ConciliacionTapete;
  onActualizarCazadores: (cazadores: Cazador[]) => void;
}

export function LiquidacionView({
  sesion,
  conciliacion,
  onActualizarCazadores,
}: LiquidacionViewProps) {
  const [subVista, setSubVista] = useState<'cazadores' | 'empresa'>('cazadores');

  // Calcular todas las liquidaciones individuales
  const liquidaciones: LiquidacionCazador[] = sesion.cazadores.map((c) =>
    calcularLiquidacionCazador(c, sesion, conciliacion)
  );

  // Calcular el cierre general de la empresa
  const cierre: CierreEmpresa = calcularCierreEmpresa(sesion, liquidaciones);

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
      {/* Selector de sub-vista y botón de descarga CSV */}
      <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-900 border border-slate-800 p-2.5 rounded-xl shadow-md">
        <div class="flex rounded-lg bg-slate-950 p-1 border border-slate-800">
          <button
            type="button"
            onClick={() => setSubVista('cazadores')}
            class={`px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-md transition ${
              subVista === 'cazadores'
                ? 'bg-emerald-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            👤 Cuentas Cazadores ({sesion.cazadores.length})
          </button>
          <button
            type="button"
            onClick={() => setSubVista('empresa')}
            class={`px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-md transition ${
              subVista === 'empresa'
                ? 'bg-emerald-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            🏢 Cierre Empresa (P&L)
          </button>
        </div>

        <button
          type="button"
          onClick={handleExportar}
          class="px-4 py-2 bg-emerald-700 hover:bg-emerald-600 active:scale-95 text-white font-bold text-xs sm:text-sm rounded-lg shadow-lg border border-emerald-500 flex items-center justify-center gap-2 transition"
        >
          <span>📥</span>
          <span>Exportar a Excel / CSV</span>
        </button>
      </div>

      {/* VISTA 1: CUENTAS INDIVIDUALES POR CAZADOR */}
      {subVista === 'cazadores' && (
        <div class="space-y-3">
          {liquidaciones.length === 0 ? (
            <div class="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-slate-500 italic">
              No hay cazadores registrados para liquidar. Añádelos en la Pizarra de Manos.
            </div>
          ) : (
            liquidaciones.map((liq) => (
              <div
                key={liq.cazadorId}
                class={`bg-slate-900 border rounded-xl p-3.5 sm:p-4 shadow-lg transition ${
                  liq.pagado ? 'border-emerald-500/50 bg-slate-900/90' : 'border-slate-800'
                }`}
              >
                {/* Cabecera de la ficha del cazador */}
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
                  <div class="flex items-center gap-2">
                    <span class="text-xl">🎯</span>
                    <div>
                      <h4 class="text-base font-bold text-white flex items-center gap-2">
                        {liq.nombre}
                        {liq.pagado && (
                          <span class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800">
                            PAGADO
                          </span>
                        )}
                      </h4>
                      <p class="text-xs text-slate-400">
                        {liq.perdicesCobradas} perdices cobradas
                        {liq.excedentePerdices > 0 &&
                          ` + ${liq.excedentePerdices.toFixed(2)} excedente tapete`}
                        {liq.conejos > 0 && ` | ${liq.conejos} conejos`}
                      </p>
                    </div>
                  </div>

                  {/* Selector de Método de Pago y Botón de Cobro */}
                  <div class="flex items-center gap-2 self-end sm:self-auto">
                    <select
                      value={liq.metodoPago}
                      onChange={(e) =>
                        handleCambiarMetodo(
                          liq.cazadorId,
                          (e.target as HTMLSelectElement).value as MetodoPago
                        )
                      }
                      class="bg-slate-950 text-xs font-semibold text-slate-200 border border-slate-700 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="efectivo">💵 Efectivo</option>
                      <option value="tarjeta">💳 Tarjeta</option>
                      <option value="transferencia">🏦 Transferencia</option>
                      <option value="pendiente">⏳ Pendiente</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => handleCambiarPago(liq.cazadorId, !liq.pagado)}
                      class={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
                        liq.pagado
                          ? 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'
                          : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow'
                      }`}
                    >
                      {liq.pagado ? 'Desmarcar Pago' : '✓ Marcar Pagado'}
                    </button>
                  </div>
                </div>

                {/* Desglose de conceptos de la factura */}
                <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1.5 py-3 text-xs border-b border-slate-800/80">
                  {/* Perdices cobradas */}
                  <div class="flex justify-between py-1 border-b border-slate-800/40">
                    <span class="text-slate-400">
                      Perdices cobradas ({liq.perdicesCobradas} × {sesion.ajustes.precioPerdiz.toFixed(2)} €):
                    </span>
                    <span class="font-bold text-white">
                      {liq.importePerdicesCobradas.toFixed(2)} €
                    </span>
                  </div>

                  {/* Excedente de perdices del tapete */}
                  {liq.excedentePerdices > 0 && (
                    <div class="flex justify-between py-1 border-b border-slate-800/40">
                      <span class="text-amber-400">
                        Excedente tapete (+{liq.excedentePerdices.toFixed(2)} piezas):
                      </span>
                      <span class="font-bold text-amber-300">
                        {liq.importeExcedentePerdices.toFixed(2)} €
                      </span>
                    </div>
                  )}

                  {/* Conejos */}
                  {liq.conejos > 0 && (
                    <div class="flex justify-between py-1 border-b border-slate-800/40">
                      <span class="text-slate-400">
                        Conejos ({liq.conejos} × {sesion.ajustes.precioConejo.toFixed(2)} €):
                      </span>
                      <span class="font-bold text-white">
                        {liq.importeConejos.toFixed(2)} €
                      </span>
                    </div>
                  )}

                  {/* Despiece */}
                  {liq.desplumadas > 0 && (
                    <div class="flex justify-between py-1 border-b border-slate-800/40">
                      <span class="text-slate-400">
                        Solo desplumadas ({liq.desplumadas} × {sesion.ajustes.precioDesplumado.toFixed(2)} €):
                      </span>
                      <span class="font-bold text-white">
                        {liq.importeDesplumadas.toFixed(2)} €
                      </span>
                    </div>
                  )}

                  {liq.envasadasVacio > 0 && (
                    <div class="flex justify-between py-1 border-b border-slate-800/40">
                      <span class="text-slate-400">
                        Desplumado + Vacío ({liq.envasadasVacio} × {sesion.ajustes.precioVacio.toFixed(2)} €):
                      </span>
                      <span class="font-bold text-white">
                        {liq.importeEnvasadasVacio.toFixed(2)} €
                      </span>
                    </div>
                  )}

                  {/* Costes compartidos */}
                  <div class="flex justify-between py-1 border-b border-slate-800/40">
                    <span class="text-slate-400">
                      Secretarios (cuota compartida {sesion.numeroSecretarios} secretarios):
                    </span>
                    <span class="font-bold text-white">
                      {liq.cuotaSecretarios.toFixed(2)} €
                    </span>
                  </div>

                  {liq.cuotaBotePropinas > 0 && (
                    <div class="flex justify-between py-1 border-b border-slate-800/40">
                      <span class="text-slate-400">Bote de Propinas (cuota compartida):</span>
                      <span class="font-bold text-white">
                        {liq.cuotaBotePropinas.toFixed(2)} €
                      </span>
                    </div>
                  )}
                </div>

                {/* Pie de la ficha con aclaración de perros y total a pagar */}
                <div class="pt-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                  <div class="text-[11px] text-sky-400/90 flex items-center gap-1">
                    <span>🐕</span>
                    <span>
                      Perros: {liq.perdicesPerrosExcluidas} piezas cobradas en la jornada (excluidas de tu cuenta).
                    </span>
                  </div>

                  <div class="flex items-center gap-2 self-end sm:self-auto">
                    <span class="text-xs text-slate-400 uppercase font-semibold">Total Cuenta:</span>
                    <span class="text-xl sm:text-2xl font-black text-emerald-400 bg-emerald-950/40 px-3 py-1 rounded-lg border border-emerald-500/40">
                      {liq.totalAPagar.toFixed(2)} €
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* VISTA 2: CIERRE GENERAL DE LA EMPRESA (P&L DEL ORGANIZADOR) */}
      {subVista === 'empresa' && (
        <div class="space-y-4">
          {/* Tarjeta de Beneficio Neto */}
          <div class="bg-gradient-to-br from-slate-900 to-slate-950 border border-emerald-500/40 rounded-xl p-4 shadow-xl">
            <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <span class="text-xs font-bold text-emerald-400 uppercase tracking-wider block">
                  Balance y Cierre General de la Jornada
                </span>
                <h3 class="text-2xl sm:text-3xl font-black text-white mt-0.5">
                  {cierre.margenNetoEmpresa.toFixed(2)} €
                </h3>
                <p class="text-xs text-slate-400 mt-1">
                  Beneficio neto organizador (Ingresos de caza y servicios menos gasto de secretarios).
                </p>
              </div>

              {/* Indicador de cobros */}
              <div class="bg-slate-950 p-3 rounded-lg border border-slate-800 text-right min-w-[160px]">
                <span class="text-xs text-slate-400 block">Progreso de Cobros:</span>
                <span class="text-base font-bold text-white">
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
          <div class="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg">
            <div class="p-3.5 border-b border-slate-800 bg-slate-950/60">
              <h4 class="text-sm font-bold text-white uppercase tracking-wider">
                Desglose Financiero Ejecutivo
              </h4>
            </div>

            <div class="divide-y divide-slate-800/80 text-sm">
              <div class="p-3 flex items-center justify-between">
                <div>
                  <span class="font-semibold text-white block">Perdices Facturadas</span>
                  <span class="text-xs text-slate-400">
                    {cierre.totalPerdicesFacturadas} perdices a {sesion.ajustes.precioPerdiz.toFixed(2)} €
                  </span>
                </div>
                <span class="font-bold text-emerald-400 text-base">
                  +{cierre.ingresosPerdices.toFixed(2)} €
                </span>
              </div>

              <div class="p-3 flex items-center justify-between">
                <div>
                  <span class="font-semibold text-white block">Conejos</span>
                  <span class="text-xs text-slate-400">
                    {cierre.totalConejos} conejos a {sesion.ajustes.precioConejo.toFixed(2)} €
                  </span>
                </div>
                <span class="font-bold text-emerald-400 text-base">
                  +{cierre.ingresosConejos.toFixed(2)} €
                </span>
              </div>

              <div class="p-3 flex items-center justify-between">
                <div>
                  <span class="font-semibold text-white block">Servicios de Despiece</span>
                  <span class="text-xs text-slate-400">
                    {cierre.totalDesplumadas} desplumadas ({cierre.ingresosDesplumado.toFixed(2)} €) +{' '}
                    {cierre.totalEnvasadasVacio} al vacío ({cierre.ingresosVacio.toFixed(2)} €)
                  </span>
                </div>
                <span class="font-bold text-emerald-400 text-base">
                  +{cierre.ingresosTotalesServicios.toFixed(2)} €
                </span>
              </div>

              <div class="p-3 flex items-center justify-between bg-slate-950/30">
                <span class="font-bold text-slate-300">Ingresos Brutos Caza y Despiece:</span>
                <span class="font-black text-white text-base">
                  {(cierre.ingresosBrutosCaza + cierre.ingresosTotalesServicios).toFixed(2)} €
                </span>
              </div>

              <div class="p-3 flex items-center justify-between text-red-300">
                <div>
                  <span class="font-semibold block">Gasto Cuadrilla Secretarios</span>
                  <span class="text-xs text-red-400/80">
                    {cierre.numeroSecretarios} secretarios a{' '}
                    {(
                      sesion.tarifaSecretarioPersonalizada ?? sesion.ajustes.tarifaSecretarioDia
                    ).toFixed(2)}{' '}
                    € / día
                  </span>
                </div>
                <span class="font-bold text-base">
                  -{cierre.gastoTotalSecretarios.toFixed(2)} €
                </span>
              </div>

              <div class="p-3 flex items-center justify-between text-slate-400">
                <div>
                  <span class="font-semibold text-slate-300 block">Bote de Propinas Repartido</span>
                  <span class="text-xs text-slate-500">Recaudado y distribuido</span>
                </div>
                <span class="font-bold text-white text-base">
                  {cierre.totalBotePropinas.toFixed(2)} €
                </span>
              </div>

              <div class="p-4 flex items-center justify-between bg-emerald-950/30 border-t-2 border-emerald-500/50">
                <span class="font-bold text-emerald-300 uppercase tracking-wider text-sm sm:text-base">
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
