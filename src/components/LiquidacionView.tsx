import { useState } from 'preact/hooks';
import {
  SesionCaza,
  ConciliacionTapete,
  LiquidacionCazador,
  CierreEmpresa,
} from '../types';
import {
  calcularLiquidacionCazador,
  calcularCierreEmpresa,
  calcularCuotaSecretariosPorCazador,
  calcularCuotaBotePorCazador,
  calcularCuotaComidaPorCazador,
} from '../services/calculations';
import { exportarSesionACSV } from '../services/export';
import { generarTicketTexto, compartirTicket, formatearEuros, formatearPiezas } from '../services/ticket';

interface LiquidacionViewProps {
  sesion: SesionCaza;
  conciliacion: ConciliacionTapete;
  onActualizarNumeroSecretarios: (num: number) => void;
  onActualizarTarifaSecretario: (tarifa: number) => void;
  onActualizarBotePropinas: (bote: number) => void;
  onActualizarComida: (comida: number) => void;
}

function Linea({ concepto, detalle, importe, clase = '' }: { concepto: string; detalle?: string; importe: string; clase?: string }) {
  return (
    <div class={`flex items-baseline justify-between gap-3 py-2 border-b border-slate-200 ${clase}`}>
      <span class="text-base text-slate-900">
        {concepto}
        {detalle && <span class="block text-sm text-slate-600">{detalle}</span>}
      </span>
      <span class="text-base font-bold text-slate-900 whitespace-nowrap">{importe}</span>
    </div>
  );
}

function Chevron({ abierto }: { abierto: boolean }) {
  return (
    <svg class={`w-5 h-5 text-slate-500 transition-transform ${abierto ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24" aria-hidden="true">
      <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  );
}

export function LiquidacionView({
  sesion,
  conciliacion,
  onActualizarNumeroSecretarios,
  onActualizarTarifaSecretario,
  onActualizarBotePropinas,
  onActualizarComida,
}: LiquidacionViewProps) {
  const [subVista, setSubVista] = useState<'cazadores' | 'empresa'>('cazadores');
  const [abiertos, setAbiertos] = useState<Record<string, boolean>>({});
  const { cazadores, ajustes, numeroSecretarios, botePropinasTotal } = sesion;
  const comidaTotal = sesion.comidaTotal || 0;
  // Plegado por defecto; abierto mientras aún no se haya apuntado nada
  const [fondosAbiertos, setFondosAbiertos] = useState(
    () => numeroSecretarios === 0 && botePropinasTotal === 0 && comidaTotal === 0
  );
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

  const cuotaComida = calcularCuotaComidaPorCazador(comidaTotal, totalCazadores);

  // Calcular todas las liquidaciones individuales
  const liquidaciones: LiquidacionCazador[] = sesion.cazadores.map((c) =>
    calcularLiquidacionCazador(c, sesion, conciliacion)
  );

  // Calcular el cierre general de la empresa
  const cierre: CierreEmpresa = calcularCierreEmpresa(sesion, liquidaciones);

  const toggleAbierto = (cazadorId: string) => {
    setAbiertos((prev) => ({ ...prev, [cazadorId]: !prev[cazadorId] }));
  };

  const handleEnviarTicket = (liq: LiquidacionCazador) => {
    const texto = generarTicketTexto(liq, sesion.fecha, ajustes, numeroSecretarios);
    void compartirTicket(texto, liq.nombre, sesion.fecha);
  };

  const handleExportar = () => {
    exportarSesionACSV(sesion, liquidaciones, cierre);
  };

  const totalJornada = liquidaciones.reduce((acc, l) => acc + l.totalAPagar, 0);

  const claseSegmento = (activo: boolean) =>
    `h-11 rounded-lg text-base font-bold transition ${
      activo ? 'bg-white text-slate-900 shadow' : 'text-slate-600'
    }`;

  return (
    <div class="space-y-3 mb-6">
      {/* RESUMEN DE LA JORNADA */}
      <section class="tarjeta p-4 flex items-end justify-between gap-3">
        <div>
          <span class="etiqueta block">Total jornada</span>
          <span class="block text-3xl font-extrabold text-slate-900 tabular-nums">{formatearEuros(totalJornada)}</span>
        </div>
        <div class="text-right">
          <span class="etiqueta block">Perdices facturadas</span>
          <span class="block text-xl font-extrabold text-slate-900">{cierre.totalPerdicesFacturadas}</span>
        </div>
      </section>

      {/* FONDOS COMPARTIDOS: SECRETARIOS Y PROPINAS (plegable) */}
      <section class="tarjeta overflow-hidden" aria-label="Secretarios, bote y comida">
        <button
          type="button"
          onClick={() => setFondosAbiertos((v) => !v)}
          aria-expanded={fondosAbiertos}
          aria-controls="fondos-compartidos"
          class="w-full min-h-[3.5rem] px-4 py-2 flex items-center justify-between gap-3 text-left active:bg-slate-50"
        >
          <span class="min-w-0">
            <span class="block text-base font-semibold text-slate-900">Secretarios, bote y comida</span>
            <span class="block text-sm text-slate-600">
              {numeroSecretarios} × {formatearEuros(tarifaSecretario)} · bote {formatearEuros(botePropinasTotal)} · comida{' '}
              {formatearEuros(comidaTotal)}
            </span>
          </span>
          <span class="flex items-center gap-2 shrink-0">
            <span class="text-right">
              <span class="block text-base font-extrabold text-slate-900 tabular-nums">
                {formatearEuros(cuotaSecretarios + cuotaBote + cuotaComida)}
              </span>
              <span class="block text-xs text-slate-600">por cazador</span>
            </span>
            <Chevron abierto={fondosAbiertos} />
          </span>
        </button>

        {fondosAbiertos && (
        <div id="fondos-compartidos" class="px-3 pb-3 border-t border-slate-200 pt-3">
        <div class="grid grid-cols-2 gap-2">
          <div>
            <label for="input-liq-secretarios" class="etiqueta block mb-1">
              Secretarios
            </label>
            <input
              id="input-liq-secretarios"
              type="number"
              inputMode="numeric"
              min="0"
              value={numeroSecretarios || ''}
              placeholder="0"
              onFocus={(e) => (e.target as HTMLInputElement).select()}
              onInput={(e) => {
                const val = parseInt((e.target as HTMLInputElement).value, 10);
                onActualizarNumeroSecretarios(isNaN(val) ? 0 : Math.max(0, val));
              }}
              class="campo-num w-full"
            />
          </div>
          <div>
            <label for="input-liq-tarifa-secretario" class="etiqueta block mb-1">
              € / secretario
            </label>
            <input
              id="input-liq-tarifa-secretario"
              type="number"
              inputMode="decimal"
              step="0.5"
              min="0"
              value={tarifaSecretario}
              onFocus={(e) => (e.target as HTMLInputElement).select()}
              onInput={(e) => {
                const val = parseFloat((e.target as HTMLInputElement).value);
                onActualizarTarifaSecretario(isNaN(val) ? 0 : Math.max(0, val));
              }}
              class="campo-num w-full"
            />
          </div>
          <div>
            <label for="input-liq-bote" class="etiqueta block mb-1">
              Bote (€)
            </label>
            <input
              id="input-liq-bote"
              type="number"
              inputMode="decimal"
              step="0.5"
              min="0"
              value={botePropinasTotal || ''}
              placeholder="0"
              onFocus={(e) => (e.target as HTMLInputElement).select()}
              onInput={(e) => {
                const val = parseFloat((e.target as HTMLInputElement).value);
                onActualizarBotePropinas(isNaN(val) ? 0 : Math.max(0, val));
              }}
              class="campo-num w-full"
            />
          </div>
          <div>
            <label for="input-liq-comida" class="etiqueta block mb-1">
              Comida (€)
            </label>
            <input
              id="input-liq-comida"
              type="number"
              inputMode="decimal"
              step="0.5"
              min="0"
              value={comidaTotal || ''}
              placeholder="0"
              onFocus={(e) => (e.target as HTMLInputElement).select()}
              onInput={(e) => {
                const val = parseFloat((e.target as HTMLInputElement).value);
                onActualizarComida(isNaN(val) ? 0 : Math.max(0, val));
              }}
              class="campo-num w-full"
            />
          </div>
        </div>
        <p class="mt-2 text-sm text-slate-600">
          Por cazador: secretarios <strong class="text-slate-900">{formatearEuros(cuotaSecretarios)}</strong> · bote{' '}
          <strong class="text-slate-900">{formatearEuros(cuotaBote)}</strong> · comida{' '}
          <strong class="text-slate-900">{formatearEuros(cuotaComida)}</strong>
        </p>
        </div>
        )}
      </section>

      {/* Selector de sub-vista */}
      <div class="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-200" role="tablist">
        <button type="button" role="tab" aria-selected={subVista === 'cazadores'} onClick={() => setSubVista('cazadores')} class={claseSegmento(subVista === 'cazadores')}>
          Cazadores ({totalCazadores})
        </button>
        <button type="button" role="tab" aria-selected={subVista === 'empresa'} onClick={() => setSubVista('empresa')} class={claseSegmento(subVista === 'empresa')}>
          Cierre empresa
        </button>
      </div>

      {/* VISTA 1: CUENTAS INDIVIDUALES POR CAZADOR */}
      {subVista === 'cazadores' &&
        (liquidaciones.length === 0 ? (
          <p class="tarjeta p-6 text-center text-base text-slate-600">
            No hay cazadores para liquidar. Añádelos en la pestaña Manos.
          </p>
        ) : (
          <section class="tarjeta divide-y divide-slate-200 overflow-hidden" aria-label="Cuentas por cazador">
            {liquidaciones.map((liq) => {
              const isOpen = !!abiertos[liq.cazadorId];
              return (
                <div key={liq.cazadorId}>
                  <button
                    type="button"
                    onClick={() => toggleAbierto(liq.cazadorId)}
                    class="w-full min-h-[3.5rem] px-4 py-2 flex items-center justify-between gap-3 text-left active:bg-slate-50"
                    aria-expanded={isOpen}
                  >
                    <span class="min-w-0">
                      <span class="block text-base font-semibold text-slate-900 truncate">{liq.nombre}</span>
                      <span class="block text-sm text-slate-600">
                        {formatearPiezas(liq.totalPerdicesFacturadas)} perdices
                        {liq.conejos > 0 && ` · ${liq.conejos} ${liq.conejos === 1 ? 'conejo' : 'conejos'}`}
                      </span>
                    </span>
                    <span class="flex items-center gap-2 shrink-0">
                      <span class="text-lg font-extrabold text-slate-900 tabular-nums">{formatearEuros(liq.totalAPagar)}</span>
                      <Chevron abierto={isOpen} />
                    </span>
                  </button>

                  {isOpen && (
                    <div class="px-4 pb-4 bg-slate-50">
                      <Linea
                        concepto="Perdices"
                        detalle={`${liq.perdicesCobradas} × ${formatearEuros(ajustes.precioPerdiz)}`}
                        importe={formatearEuros(liq.importePerdicesCobradas)}
                      />
                      {liq.excedentePerdices > 0 && (
                        <Linea
                          concepto="Derrama del tapete"
                          detalle={`+${formatearPiezas(liq.excedentePerdices)} piezas`}
                          importe={formatearEuros(liq.importeExcedentePerdices)}
                          clase="text-amber-800"
                        />
                      )}
                      {liq.conejos > 0 && (
                        <Linea concepto="Conejos" detalle={`${liq.conejos} × ${formatearEuros(ajustes.precioConejo)}`} importe={formatearEuros(liq.importeConejos)} />
                      )}
                      {liq.desplumadas > 0 && (
                        <Linea concepto="Peladas" detalle={`${liq.desplumadas} × ${formatearEuros(ajustes.precioDesplumado)}`} importe={formatearEuros(liq.importeDesplumadas)} />
                      )}
                      {liq.envasadasVacio > 0 && (
                        <Linea concepto="Peladas + vacío" detalle={`${liq.envasadasVacio} × ${formatearEuros(ajustes.precioVacio)}`} importe={formatearEuros(liq.importeEnvasadasVacio)} />
                      )}
                      <Linea concepto="Secretarios" detalle={`${numeroSecretarios} a partes iguales`} importe={formatearEuros(liq.cuotaSecretarios)} />
                      {liq.cuotaBotePropinas > 0 && (
                        <Linea concepto="Bote de propinas" importe={formatearEuros(liq.cuotaBotePropinas)} />
                      )}
                      {liq.cuotaComida > 0 && (
                        <Linea concepto="Comida" detalle="a partes iguales" importe={formatearEuros(liq.cuotaComida)} />
                      )}
                      <div class="flex items-baseline justify-between pt-3 border-t-2 border-slate-900 mt-1">
                        <span class="text-lg font-extrabold text-slate-900">Total</span>
                        <span class="text-2xl font-extrabold text-perdiz-800 tabular-nums">{formatearEuros(liq.totalAPagar)}</span>
                      </div>
                      <p class="text-sm text-slate-600 mt-2">
                        Perros: {liq.perdicesPerrosExcluidas} piezas en la jornada (no se cobran).
                      </p>
                      <button
                        type="button"
                        onClick={() => handleEnviarTicket(liq)}
                        class="boton-primario w-full mt-3 flex items-center justify-center gap-2"
                      >
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24" aria-hidden="true">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v13" />
                        </svg>
                        Enviar ticket
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </section>
        ))}

      {/* VISTA 2: CIERRE GENERAL DE LA EMPRESA */}
      {subVista === 'empresa' && (
        <section class="tarjeta p-4" aria-label="Cierre de la empresa">
          <span class="etiqueta block">Margen neto de la empresa</span>
          <span class="block text-3xl font-extrabold text-perdiz-800 tabular-nums mb-3">
            {formatearEuros(cierre.margenNetoEmpresa)}
          </span>
          <Linea
            concepto="Perdices facturadas"
            detalle={`${cierre.totalPerdicesFacturadas} a ${formatearEuros(ajustes.precioPerdiz)}`}
            importe={`+${formatearEuros(cierre.ingresosPerdices)}`}
          />
          <Linea
            concepto="Conejos"
            detalle={`${cierre.totalConejos} a ${formatearEuros(ajustes.precioConejo)}`}
            importe={`+${formatearEuros(cierre.ingresosConejos)}`}
          />
          <Linea
            concepto="Peladas"
            detalle={`${cierre.totalDesplumadas} a ${formatearEuros(ajustes.precioDesplumado)}`}
            importe={`+${formatearEuros(cierre.ingresosDesplumado)}`}
          />
          <Linea
            concepto="Peladas + vacío"
            detalle={`${cierre.totalEnvasadasVacio} a ${formatearEuros(ajustes.precioVacio)}`}
            importe={`+${formatearEuros(cierre.ingresosVacio)}`}
          />
          <Linea
            concepto="Secretarios"
            detalle={`${cierre.numeroSecretarios} a ${formatearEuros(cierre.tarifaSecretario)} / día`}
            importe={`+${formatearEuros(cierre.ingresosSecretarios)}`}
          />
          <Linea
            concepto="Comida"
            detalle={`${formatearEuros(cuotaComida)} × ${totalCazadores} cazadores`}
            importe={`+${formatearEuros(cierre.totalComida)}`}
          />
          <Linea
            concepto="Total ingresos facturados"
            importe={formatearEuros(
              cierre.ingresosBrutosCaza + cierre.ingresosTotalesServicios + cierre.ingresosSecretarios + cierre.totalComida
            )}
            clase="font-bold"
          />
          <Linea concepto="Bote de propinas repartido" detalle="Recaudado y distribuido" importe={formatearEuros(cierre.totalBotePropinas)} />
          <div class="flex items-baseline justify-between pt-3 border-t-2 border-slate-900 mt-1">
            <span class="text-lg font-extrabold text-slate-900">Margen neto</span>
            <span class="text-2xl font-extrabold text-perdiz-800 tabular-nums">{formatearEuros(cierre.margenNetoEmpresa)}</span>
          </div>
        </section>
      )}

      {/* Botón flotante: exportar CSV (solo si hay algo que exportar) */}
      {totalCazadores > 0 && (
        <button type="button" onClick={handleExportar} class="boton-flotante">
          <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
            <path d="M12 4v12M6 10l6 6 6-6M4 20h16" />
          </svg>
          Exportar CSV
        </button>
      )}
    </div>
  );
}
