import { useState, useEffect, useRef } from 'preact/hooks';
import { Cazador } from '../types';
import { calcularSubtotalesManos } from '../services/calculations';
import { claseCampoTabla } from './tamanoTabla';

interface MatrizManosProps {
  cazadores: Cazador[];
  perdicesPerrosPorMano: number[];
  numeroManos: number;
  catalogoCazadores: string[];
  onActualizarCazadores: (cazadores: Cazador[]) => void;
  onActualizarPerdicesPerros: (perdices: number[]) => void;
  onActualizarNumeroManos: (num: number) => void;
  onGuardarNuevoNombre: (nombre: string) => void;
  /** Paso de tamaño de las tablas elegido en Ajustes (0 = 44 px). */
  tamanoTabla: number;
}

export function MatrizManos({
  cazadores,
  perdicesPerrosPorMano,
  numeroManos,
  catalogoCazadores,
  onActualizarCazadores,
  onActualizarPerdicesPerros,
  onActualizarNumeroManos,
  onGuardarNuevoNombre,
  tamanoTabla,
}: MatrizManosProps) {
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [mostrarSugerencias, setMostrarSugerencias] = useState(false);
  const [hojaAbierta, setHojaAbierta] = useState(false);
  const refInputNombre = useRef<HTMLInputElement>(null);

  // Al abrir la hoja, el teclado sale directamente en el campo del nombre
  useEffect(() => {
    if (hojaAbierta) refInputNombre.current?.focus();
  }, [hojaAbierta]);

  const abrirHoja = () => setHojaAbierta(true);

  // Intro en el teclado del móvil baja al siguiente cazador en la misma mano
  // (los perros van al final). Tras la última fila salta al primero de la
  // mano siguiente, y tras conejos cierra el teclado.
  // El teclado numérico del iPhone no tiene Intro: allí se baja con la flecha ˅
  // de la barra sobre el teclado, que sigue el orden de tabIndex (ordenTab).
  const bajarAlSiguiente = (e: KeyboardEvent) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const actual = e.currentTarget as HTMLInputElement;
    const tabla = actual.closest('table');
    if (!tabla) return;
    const col = Number(actual.dataset.col);
    const fila = Number(actual.dataset.fila);
    const siguiente =
      tabla.querySelector<HTMLInputElement>(`input[data-col="${col}"][data-fila="${fila + 1}"]`) ??
      tabla.querySelector<HTMLInputElement>(`input[data-col="${col + 1}"][data-fila="0"]`);
    if (siguiente) siguiente.focus();
    else actual.blur();
  };

  // Tras añadir o quitar, se cierra la hoja y queda a la vista la tabla de manos
  const cerrarHoja = () => {
    setHojaAbierta(false);
    setNuevoNombre('');
    setMostrarSugerencias(false);
  };

  // Filtrar nombres para autocompletado
  const sugerencias = catalogoCazadores.filter(
    (n) =>
      nuevoNombre.trim().length > 0 &&
      n.toLowerCase().includes(nuevoNombre.trim().toLowerCase()) &&
      !cazadores.some((c) => c.nombre.toLowerCase() === n.toLowerCase())
  );

  // Añadir nuevo cazador
  const handleAnadirCazador = (nombreParaAnadir?: string) => {
    const nombreFinal = (nombreParaAnadir || nuevoNombre).trim();
    if (!nombreFinal) return;

    const nuevoCazador: Cazador = {
      id: `cazador-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      nombre: nombreFinal,
      perdicesPorMano: Array(numeroManos).fill(0),
      conejos: 0,
      desplumadas: 0,
      envasadasVacio: 0,
      pagado: false,
      metodoPago: 'efectivo',
    };

    onGuardarNuevoNombre(nombreFinal);
    onActualizarCazadores([...cazadores, nuevoCazador]);
    cerrarHoja();
  };

  // Eliminar cazador
  const handleEliminarCazador = (id: string, nombre: string) => {
    if (confirm(`¿Eliminar a ${nombre} de la jornada? Se perderán sus capturas.`)) {
      onActualizarCazadores(cazadores.filter((c) => c.id !== id));
    }
  };

  // Actualizar perdices de un cazador en una mano
  const handleCambioPerdiz = (cazadorId: string, manoIndex: number, valor: number) => {
    const actualizados = cazadores.map((c) => {
      if (c.id === cazadorId) {
        const copiaManos = [...(c.perdicesPorMano || Array(numeroManos).fill(0))];
        copiaManos[manoIndex] = Math.max(0, valor);
        return { ...c, perdicesPorMano: copiaManos };
      }
      return c;
    });
    onActualizarCazadores(actualizados);
  };

  // Actualizar perdices cobradas por perros
  const handleCambioPerro = (manoIndex: number, valor: number) => {
    const copia = [...(perdicesPerrosPorMano || Array(numeroManos).fill(0))];
    copia[manoIndex] = Math.max(0, valor);
    onActualizarPerdicesPerros(copia);
  };

  // Añadir una nueva mano a la jornada
  const handleAnadirMano = () => {
    const nuevoTotal = numeroManos + 1;
    onActualizarNumeroManos(nuevoTotal);

    // Ajustar arrays de cazadores
    const actualizados = cazadores.map((c) => ({
      ...c,
      perdicesPorMano: [...(c.perdicesPorMano || []), 0],
    }));
    onActualizarCazadores(actualizados);

    // Ajustar array de perros
    onActualizarPerdicesPerros([...(perdicesPerrosPorMano || []), 0]);
    cerrarHoja();
  };

  // Eliminar última mano si hay más de 1
  const handleEliminarUltimaMano = () => {
    if (numeroManos <= 1) return;
    if (confirm(`¿Eliminar la Mano ${numeroManos}? Se perderán los datos anotados en ella.`)) {
      const nuevoTotal = numeroManos - 1;
      onActualizarNumeroManos(nuevoTotal);

      const actualizados = cazadores.map((c) => ({
        ...c,
        perdicesPorMano: (c.perdicesPorMano || []).slice(0, nuevoTotal),
      }));
      onActualizarCazadores(actualizados);

      onActualizarPerdicesPerros((perdicesPerrosPorMano || []).slice(0, nuevoTotal));
      cerrarHoja();
    }
  };

  // Actualizar conejos de un cazador
  const handleCambioConejos = (cazadorId: string, valor: number) => {
    const actualizados = cazadores.map((c) => {
      if (c.id === cazadorId) {
        return { ...c, conejos: Math.max(0, valor) };
      }
      return c;
    });
    onActualizarCazadores(actualizados);
  };

  const { subtotalesCazadoresPorMano, perrosPorMano, totalPerdicesCazadores, totalPerdicesPerros } =
    calcularSubtotalesManos(cazadores, perdicesPerrosPorMano, numeroManos);

  const totalConejos = cazadores.reduce((acc, c) => acc + (c.conejos || 0), 0);

  // Orden de foco por mano (columna) y no por cazador: la tecla "siguiente" de
  // Android, el Tab y la flecha ˅ del iPhone bajan al siguiente de la misma mano.
  // Mismo recorrido que bajarAlSiguiente: cazadores → perros → mano siguiente → conejos.
  const filasPorColumna = cazadores.length + 1;
  const ordenTab = (fila: number, col: number) => 1 + col * filasPorColumna + fila;

  // Celdas compactas: 44 px de campo + 4 px de margen, para que quepan más manos en pantalla
  const claseCelda = 'p-0.5 py-1 border-t border-slate-200 text-center';
  const claseCampo = claseCampoTabla(tamanoTabla);
  // Columna fija del nombre: se queda visible al desplazar las manos en horizontal
  const claseColumnaFija = 'sticky left-0 bg-white z-10 border-r border-slate-200 pr-1.5';

  return (
    <>
      <section class="tarjeta p-1.5 mb-4" aria-label="Capturas por mano">
        {cazadores.length === 0 ? (
          <p class="p-6 text-center text-base text-slate-600">
            Aún no hay cazadores. Pulsa <strong class="text-slate-900">Añadir</strong> para apuntar el primero.
          </p>
        ) : (
          <div class="overflow-x-auto">
            <table class="w-full border-separate border-spacing-0 tabular-nums">
              <thead>
                <tr>
                  <th scope="col" class={`p-1 pb-2 text-left text-xs font-bold text-slate-600 ${claseColumnaFija}`}>
                    Cazador · total
                  </th>
                  {Array.from({ length: numeroManos }).map((_, idx) => (
                    <th key={idx} scope="col" class="p-0.5 pb-2 text-center text-xs font-bold text-slate-600">
                      M{idx + 1}
                    </th>
                  ))}
                  <th scope="col" class="p-0.5 pb-2 text-center text-xs font-bold text-amber-700">
                    Con.
                  </th>
                </tr>
              </thead>

              <tbody>
                {cazadores.map((cazador, fila) => {
                  const totalCazador = (cazador.perdicesPorMano || []).reduce(
                    (acc, v) => acc + (v || 0),
                    0
                  );
                  return (
                    <tr key={cazador.id}>
                      <th scope="row" class={`p-0 border-t border-slate-200 text-left ${claseColumnaFija}`}>
                        <button
                          type="button"
                          onClick={() => handleEliminarCazador(cazador.id, cazador.nombre)}
                          aria-label={`${cazador.nombre}, total ${totalCazador}. Pulsa para eliminar`}
                          class="w-[5.75rem] min-h-[3rem] px-1 py-1 flex flex-col items-start justify-center text-left rounded-lg active:bg-red-50"
                        >
                          <span class="block w-full text-sm font-semibold text-slate-900 leading-tight truncate">
                            {cazador.nombre}
                          </span>
                          <span class="block text-lg font-extrabold text-slate-900 leading-tight">{totalCazador}</span>
                        </button>
                      </th>

                      {Array.from({ length: numeroManos }).map((_, mIdx) => (
                        <td key={mIdx} class={claseCelda}>
                          <input
                            type="number"
                            inputMode="numeric"
                            min="0"
                            aria-label={`${cazador.nombre}, mano ${mIdx + 1}`}
                            enterKeyHint="next"
                            data-fila={fila}
                            data-col={mIdx}
                            tabIndex={ordenTab(fila, mIdx)}
                            onKeyDown={bajarAlSiguiente}
                            value={cazador.perdicesPorMano?.[mIdx] ?? 0}
                            onFocus={(e) => (e.target as HTMLInputElement).select()}
                            onInput={(e) => {
                              const val = parseInt((e.target as HTMLInputElement).value, 10);
                              handleCambioPerdiz(cazador.id, mIdx, isNaN(val) ? 0 : val);
                            }}
                            class={claseCampo}
                          />
                        </td>
                      ))}

                      <td class={claseCelda}>
                        <input
                          type="number"
                          inputMode="numeric"
                          min="0"
                          aria-label={`${cazador.nombre}, conejos`}
                          enterKeyHint={fila === cazadores.length - 1 ? 'done' : 'next'}
                          data-fila={fila}
                          data-col={numeroManos}
                          tabIndex={ordenTab(fila, numeroManos)}
                          onKeyDown={bajarAlSiguiente}
                          value={cazador.conejos || ''}
                          placeholder="0"
                          onFocus={(e) => (e.target as HTMLInputElement).select()}
                          onInput={(e) => {
                            const val = parseInt((e.target as HTMLInputElement).value, 10);
                            handleCambioConejos(cazador.id, isNaN(val) ? 0 : val);
                          }}
                          class={`${claseCampo} text-amber-700`}
                        />
                      </td>
                    </tr>
                  );
                })}

                {/* FILA DE PERROS (NO FACTURABLE) */}
                <tr>
                  <th scope="row" class={`p-1 border-t border-slate-200 text-left ${claseColumnaFija}`}>
                    <span class="block text-sm font-bold text-sky-700 leading-tight">Perros</span>
                    <span class="block text-lg font-extrabold text-sky-700 leading-tight">{totalPerdicesPerros}</span>
                    <span class="block text-[11px] font-medium text-slate-600">no se cobra</span>
                  </th>
                  {Array.from({ length: numeroManos }).map((_, mIdx) => (
                    <td key={mIdx} class={claseCelda}>
                      <input
                        type="number"
                        inputMode="numeric"
                        min="0"
                        aria-label={`Perros, mano ${mIdx + 1}`}
                        enterKeyHint="next"
                        data-fila={cazadores.length}
                        data-col={mIdx}
                        tabIndex={ordenTab(cazadores.length, mIdx)}
                        onKeyDown={bajarAlSiguiente}
                        value={perrosPorMano[mIdx] ?? 0}
                        onFocus={(e) => (e.target as HTMLInputElement).select()}
                        onInput={(e) => {
                          const val = parseInt((e.target as HTMLInputElement).value, 10);
                          handleCambioPerro(mIdx, isNaN(val) ? 0 : val);
                        }}
                        class={`${claseCampo} text-sky-700 border-sky-300`}
                      />
                    </td>
                  ))}
                  <td class={`${claseCelda} text-slate-400`}>–</td>
                </tr>
              </tbody>

              {/* SUBTOTAL DE CAZADORES POR MANO */}
              <tfoot>
                <tr>
                  <th scope="row" class={`p-1 pt-2 border-t-2 border-t-slate-900 text-left ${claseColumnaFija}`}>
                    <span class="block text-xs font-bold text-slate-600 leading-tight">Cazadores</span>
                    <span class="block text-xl font-extrabold text-perdiz-800 leading-tight">{totalPerdicesCazadores}</span>
                  </th>
                  {subtotalesCazadoresPorMano.map((sub, idx) => (
                    <td key={idx} class="p-0.5 pt-2 border-t-2 border-slate-900 text-center text-lg font-extrabold text-slate-900">
                      {sub}
                    </td>
                  ))}
                  <td class="p-0.5 pt-2 border-t-2 border-slate-900 text-center text-lg font-extrabold text-amber-700">
                    {totalConejos}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </section>

      {/* Botón flotante principal, encima de la barra inferior */}
      <button type="button" onClick={abrirHoja} class="boton-flotante">
        <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
          <path d="M12 5v14M5 12h14" />
        </svg>
        Añadir
      </button>

      {/* Hoja inferior: añadir cazador y gestionar manos */}
      {hojaAbierta && (
        <div class="fixed inset-0 z-40 flex items-end bg-slate-900/40" onClick={cerrarHoja}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Añadir cazador o mano"
            class="w-full max-w-3xl mx-auto bg-white rounded-t-3xl p-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))] flex flex-col gap-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div class="w-10 h-1.5 rounded-full bg-slate-300 self-center" aria-hidden="true"></div>

            <div class="relative">
              <label for="input-nuevo-cazador" class="etiqueta block mb-1">
                Nuevo cazador
              </label>
              <div class="flex gap-2">
                <input
                  ref={refInputNombre}
                  id="input-nuevo-cazador"
                  enterKeyHint="done"
                  autoCapitalize="words"
                  type="text"
                  value={nuevoNombre}
                  placeholder="Nombre (ej. Alberto Gómez)"
                  onInput={(e) => {
                    setNuevoNombre((e.target as HTMLInputElement).value);
                    setMostrarSugerencias(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAnadirCazador();
                  }}
                  onFocus={() => setMostrarSugerencias(true)}
                  class="campo flex-1"
                />
                <button
                  type="button"
                  onClick={() => handleAnadirCazador()}
                  aria-label="Añadir cazador"
                  class="boton-primario w-12 px-0 text-2xl"
                >
                  +
                </button>
              </div>

              {mostrarSugerencias && sugerencias.length > 0 && (
                <ul class="mt-2 border border-slate-200 rounded-xl divide-y divide-slate-200 max-h-48 overflow-y-auto">
                  {sugerencias.map((sug) => (
                    <li key={sug}>
                      <button
                        type="button"
                        onClick={() => handleAnadirCazador(sug)}
                        class="w-full h-12 px-3 text-left text-base font-medium text-slate-900 flex items-center justify-between active:bg-perdiz-50"
                      >
                        <span>{sug}</span>
                        <span class="text-sm text-perdiz-800 font-semibold">+ añadir</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <span class="etiqueta block mb-1">Manos de la jornada: {numeroManos}</span>
              <div class="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleEliminarUltimaMano}
                  disabled={numeroManos <= 1}
                  class="boton-secundario disabled:opacity-40"
                >
                  − Quitar mano {numeroManos}
                </button>
                <button type="button" onClick={handleAnadirMano} class="boton-secundario text-perdiz-800">
                  + Añadir mano {numeroManos + 1}
                </button>
              </div>
            </div>

            <button type="button" onClick={cerrarHoja} class="boton-secundario w-full">
              Cerrar
            </button>
          </div>
        </div>
      )}
    </>
  );
}
