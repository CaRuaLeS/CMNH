import { useState } from 'preact/hooks';
import { Cazador } from '../types';
import { calcularSubtotalesManos } from '../services/calculations';

interface MatrizManosProps {
  cazadores: Cazador[];
  perdicesPerrosPorMano: number[];
  numeroManos: number;
  catalogoCazadores: string[];
  onActualizarCazadores: (cazadores: Cazador[]) => void;
  onActualizarPerdicesPerros: (perdices: number[]) => void;
  onActualizarNumeroManos: (num: number) => void;
  onGuardarNuevoNombre: (nombre: string) => void;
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
}: MatrizManosProps) {
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [mostrarSugerencias, setMostrarSugerencias] = useState(false);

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
    setNuevoNombre('');
    setMostrarSugerencias(false);
  };

  // Eliminar cazador
  const handleEliminarCazador = (id: string) => {
    if (confirm('¿Eliminar este cazador de la jornada?')) {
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

  return (
    <div class="bg-slate-900 border border-slate-800 rounded-xl p-3 sm:p-4 shadow-lg mb-6">
      {/* Barra de entrada de cazador */}
      <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-800">
        <div class="relative flex-1">
          <div class="flex gap-2">
            <input
              type="text"
              value={nuevoNombre}
              placeholder="Nombre del cazador (ej. Alberto Gómez)..."
              onInput={(e) => {
                setNuevoNombre((e.target as HTMLInputElement).value);
                setMostrarSugerencias(true);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAnadirCazador();
              }}
              onFocus={() => setMostrarSugerencias(true)}
              class="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="button"
              onClick={() => handleAnadirCazador()}
              class="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-semibold text-sm rounded-lg shadow transition whitespace-nowrap"
            >
              + Añadir
            </button>
          </div>

          {/* Menú flotante de autocompletado */}
          {mostrarSugerencias && sugerencias.length > 0 && (
            <div class="absolute left-0 right-0 top-full mt-1 bg-slate-950 border border-slate-700 rounded-lg shadow-2xl z-20 max-h-48 overflow-y-auto">
              <div class="p-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-800">
                Sugerencias de cazadores:
              </div>
              {sugerencias.map((sug) => (
                <button
                  type="button"
                  key={sug}
                  onClick={() => handleAnadirCazador(sug)}
                  class="w-full text-left px-3 py-2 text-sm text-slate-200 hover:bg-slate-800 hover:text-emerald-400 transition flex items-center justify-between"
                >
                  <span>{sug}</span>
                  <span class="text-xs text-slate-500">+ seleccionar</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Acciones de gestión de Manos */}
        <div class="flex items-center gap-2 self-end sm:self-auto">
          {numeroManos > 1 && (
            <button
              type="button"
              onClick={handleEliminarUltimaMano}
              class="px-2.5 py-1.5 bg-slate-800 hover:bg-red-950 text-slate-400 hover:text-red-400 border border-slate-700 rounded-lg text-xs font-semibold transition"
              title="Eliminar última mano"
            >
              - Quitar Mano
            </button>
          )}
          <button
            type="button"
            onClick={handleAnadirMano}
            class="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 active:scale-95 text-emerald-400 border border-slate-700 rounded-lg text-xs font-semibold transition flex items-center gap-1"
          >
            <span>+</span> Añadir Mano ({numeroManos + 1})
          </button>
        </div>
      </div>

      {/* Tabla Matriz con scroll horizontal en móvil */}
      <div class="overflow-x-auto rounded-lg border border-slate-800 shadow-inner">
        <table class="w-full text-left border-collapse min-w-[500px]">
          <thead>
            <tr class="bg-slate-950/80 text-slate-400 text-xs uppercase tracking-wider border-b border-slate-800">
              <th class="p-3 sticky left-0 bg-slate-950 z-10 w-40 sm:w-48 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.5)]">
                Cazador
              </th>
              {Array.from({ length: numeroManos }).map((_, idx) => (
                <th key={idx} class="p-3 text-center min-w-[65px] font-bold text-slate-300">
                  Mano {idx + 1}
                </th>
              ))}
              <th class="p-3 text-center min-w-[65px] font-bold text-amber-400">
                Conejos
              </th>
              <th class="p-3 text-center min-w-[75px] text-emerald-400 font-black">
                Total
              </th>
              <th class="p-3 text-center w-12"></th>
            </tr>
          </thead>

          <tbody class="divide-y divide-slate-800/60 text-sm">
            {cazadores.length === 0 ? (
              <tr>
                <td
                  colSpan={numeroManos + 4}
                  class="p-8 text-center text-slate-500 italic bg-slate-950/30"
                >
                  No hay cazadores registrados todavía. Escribe un nombre arriba y pulsa &quot;+ Añadir&quot;.
                </td>
              </tr>
            ) : (
              cazadores.map((cazador) => {
                const totalCazador = (cazador.perdicesPorMano || []).reduce(
                  (acc, v) => acc + (v || 0),
                  0
                );
                return (
                  <tr key={cazador.id} class="hover:bg-slate-800/40 transition">
                    <td class="p-2.5 font-medium text-white sticky left-0 bg-slate-900 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.5)] truncate max-w-[160px]">
                      {cazador.nombre}
                    </td>

                    {Array.from({ length: numeroManos }).map((_, mIdx) => (
                      <td key={mIdx} class="p-1.5 text-center">
                        <input
                          type="number"
                          min="0"
                          value={cazador.perdicesPorMano?.[mIdx] ?? 0}
                          onFocus={(e) => (e.target as HTMLInputElement).select()}
                          onInput={(e) => {
                            const val = parseInt((e.target as HTMLInputElement).value, 10);
                            handleCambioPerdiz(cazador.id, mIdx, isNaN(val) ? 0 : val);
                          }}
                          class="w-14 h-11 text-center font-bold text-base bg-slate-950 text-white border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </td>
                    ))}

                    <td class="p-1.5 text-center">
                      <input
                        type="number"
                        min="0"
                        value={cazador.conejos || ''}
                        placeholder="0"
                        onFocus={(e) => (e.target as HTMLInputElement).select()}
                        onInput={(e) => {
                          const val = parseInt((e.target as HTMLInputElement).value, 10);
                          handleCambioConejos(cazador.id, isNaN(val) ? 0 : val);
                        }}
                        class="w-14 h-11 text-center font-bold text-base bg-slate-950 text-amber-300 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400"
                      />
                    </td>

                    <td class="p-2.5 text-center font-black text-emerald-400 text-base">
                      {totalCazador}
                    </td>

                    <td class="p-2.5 text-center">
                      <button
                        type="button"
                        onClick={() => handleEliminarCazador(cazador.id)}
                        class="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-950/30 rounded transition"
                        title="Eliminar cazador"
                        aria-label={`Eliminar cazador ${cazador.nombre}`}
                      >
                        ✕
                      </button>
                    </td>
                  </tr>
                );
              })
            )}

            {/* FILA DE SUBTOTAL DE CAZADORES POR MANO */}
            <tr class="bg-slate-950 font-bold border-t-2 border-slate-700">
              <td class="p-3 sticky left-0 bg-slate-950 text-emerald-400 uppercase text-xs tracking-wider shadow-[2px_0_5px_-2px_rgba(0,0,0,0.5)]">
                Subtotal Cazadores
              </td>
              {subtotalesCazadoresPorMano.map((sub, idx) => (
                <td key={idx} class="p-3 text-center text-emerald-400 text-base font-black">
                  {sub}
                </td>
              ))}
              <td class="p-3 text-center text-amber-400 text-base font-black">
                {totalConejos}
              </td>
              <td class="p-3 text-center text-emerald-400 text-lg font-black bg-emerald-950/20">
                {totalPerdicesCazadores}
              </td>
              <td class="p-3"></td>
            </tr>

            {/* FILA DE PERROS (NO FACTURABLE) DIRECTAMENTE DEBAJO DEL SUBTOTAL */}
            <tr class="bg-slate-950/90 font-medium border-t border-slate-800">
              <td class="p-3 sticky left-0 bg-slate-950 text-sky-400 text-xs shadow-[2px_0_5px_-2px_rgba(0,0,0,0.5)]">
                <div>
                  <div class="font-bold">Perros</div>
                  <div class="text-[10px] text-slate-500 font-normal">No facturable</div>
                </div>
              </td>
              {Array.from({ length: numeroManos }).map((_, mIdx) => (
                <td key={mIdx} class="p-1.5 text-center">
                  <input
                    type="number"
                    min="0"
                    value={perrosPorMano[mIdx] ?? 0}
                    onFocus={(e) => (e.target as HTMLInputElement).select()}
                    onInput={(e) => {
                      const val = parseInt((e.target as HTMLInputElement).value, 10);
                      handleCambioPerro(mIdx, isNaN(val) ? 0 : val);
                    }}
                    class="w-14 h-11 text-center font-bold text-base bg-slate-950 text-sky-300 border border-sky-600/40 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </td>
              ))}
              <td class="p-3 text-center text-slate-600 font-bold">-</td>
              <td class="p-3 text-center text-sky-400 text-base font-black bg-sky-950/20">
                {totalPerdicesPerros}
              </td>
              <td class="p-3"></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
