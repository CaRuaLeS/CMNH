import { useState } from 'preact/hooks';
import { AjustesTemporada } from '../types';

interface ModalAjustesProps {
  abierto: boolean;
  onCerrar: () => void;
  ajustes: AjustesTemporada;
  onGuardarAjustes: (ajustes: AjustesTemporada) => void;
  catalogoCazadores: string[];
  onEliminarNombreCatalogo: (nombre: string) => void;
  onReiniciarJornada: () => void;
}

export function ModalAjustes({
  abierto,
  onCerrar,
  ajustes,
  onGuardarAjustes,
  catalogoCazadores,
  onEliminarNombreCatalogo,
  onReiniciarJornada,
}: ModalAjustesProps) {
  if (!abierto) return null;

  const [formAjustes, setFormAjustes] = useState<AjustesTemporada>({ ...ajustes });

  const handleCambioPrecio = (campo: keyof AjustesTemporada, valor: number) => {
    setFormAjustes((prev) => ({
      ...prev,
      [campo]: Math.max(0, valor),
    }));
  };

  const handleGuardar = () => {
    onGuardarAjustes(formAjustes);
    onCerrar();
  };

  const handleConfirmarReinicio = () => {
    if (
      confirm(
        '¿Iniciar una nueva jornada de caza? Se borrarán las capturas actuales, pero se conservarán las tarifas y el catálogo de cazadores.'
      )
    ) {
      onReiniciarJornada();
      onCerrar();
    }
  };

  return (
    <div class="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div class="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Cabecera del Modal */}
        <div class="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/80">
          <div class="flex items-center gap-2">
            <span class="text-xl">⚙️</span>
            <h3 class="text-base sm:text-lg font-bold text-white">
              Ajustes de Temporada y Sistema
            </h3>
          </div>
          <button
            type="button"
            onClick={onCerrar}
            class="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
          >
            ✕
          </button>
        </div>

        {/* Contenido scrolleable */}
        <div class="p-4 overflow-y-auto space-y-6 text-sm divide-y divide-slate-800">
          {/* SECCIÓN 1: TARIFAS DE TEMPORADA */}
          <div>
            <h4 class="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-3">
              Tarifas Vigentes de la Temporada
            </h4>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label for="precio-perdiz" class="text-xs text-slate-400 block mb-1">
                  Precio Perdiz Cobrada:
                </label>
                <div class="relative">
                  <input
                    id="precio-perdiz"
                    type="number"
                    step="0.5"
                    min="0"
                    value={formAjustes.precioPerdiz}
                    onFocus={(e) => (e.target as HTMLInputElement).select()}
                    onInput={(e) =>
                      handleCambioPrecio(
                        'precioPerdiz',
                        parseFloat((e.target as HTMLInputElement).value) || 0
                      )
                    }
                    class="w-full bg-slate-950 text-white font-bold text-base border border-slate-700 rounded-lg p-2 pr-7 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <span class="absolute right-2.5 top-2.5 text-slate-500 font-bold">€</span>
                </div>
              </div>

              <div>
                <label for="precio-conejo" class="text-xs text-slate-400 block mb-1">
                  Precio Conejo:
                </label>
                <div class="relative">
                  <input
                    id="precio-conejo"
                    type="number"
                    step="0.5"
                    min="0"
                    value={formAjustes.precioConejo}
                    onFocus={(e) => (e.target as HTMLInputElement).select()}
                    onInput={(e) =>
                      handleCambioPrecio(
                        'precioConejo',
                        parseFloat((e.target as HTMLInputElement).value) || 0
                      )
                    }
                    class="w-full bg-slate-950 text-white font-bold text-base border border-slate-700 rounded-lg p-2 pr-7 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <span class="absolute right-2.5 top-2.5 text-slate-500 font-bold">€</span>
                </div>
              </div>

              <div>
                <label for="tarifa-secretario" class="text-xs text-slate-400 block mb-1">
                  Tarifa Día Secretario:
                </label>
                <div class="relative">
                  <input
                    id="tarifa-secretario"
                    type="number"
                    step="0.5"
                    min="0"
                    value={formAjustes.tarifaSecretarioDia}
                    onFocus={(e) => (e.target as HTMLInputElement).select()}
                    onInput={(e) =>
                      handleCambioPrecio(
                        'tarifaSecretarioDia',
                        parseFloat((e.target as HTMLInputElement).value) || 0
                      )
                    }
                    class="w-full bg-slate-950 text-white font-bold text-base border border-slate-700 rounded-lg p-2 pr-7 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <span class="absolute right-2.5 top-2.5 text-slate-500 font-bold">€</span>
                </div>
              </div>

              <div>
                <label for="precio-desplumado" class="text-xs text-slate-400 block mb-1">
                  Precio Solo Desplumado:
                </label>
                <div class="relative">
                  <input
                    id="precio-desplumado"
                    type="number"
                    step="0.5"
                    min="0"
                    value={formAjustes.precioDesplumado}
                    onFocus={(e) => (e.target as HTMLInputElement).select()}
                    onInput={(e) =>
                      handleCambioPrecio(
                        'precioDesplumado',
                        parseFloat((e.target as HTMLInputElement).value) || 0
                      )
                    }
                    class="w-full bg-slate-950 text-white font-bold text-base border border-slate-700 rounded-lg p-2 pr-7 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <span class="absolute right-2.5 top-2.5 text-slate-500 font-bold">€</span>
                </div>
              </div>

              <div class="sm:col-span-2">
                <label for="precio-vacio" class="text-xs text-slate-400 block mb-1">
                  Precio Desplumado + Envasado al Vacío:
                </label>
                <div class="relative">
                  <input
                    id="precio-vacio"
                    type="number"
                    step="0.5"
                    min="0"
                    value={formAjustes.precioVacio}
                    onFocus={(e) => (e.target as HTMLInputElement).select()}
                    onInput={(e) =>
                      handleCambioPrecio(
                        'precioVacio',
                        parseFloat((e.target as HTMLInputElement).value) || 0
                      )
                    }
                    class="w-full bg-slate-950 text-white font-bold text-base border border-slate-700 rounded-lg p-2 pr-7 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <span class="absolute right-2.5 top-2.5 text-slate-500 font-bold">€</span>
                </div>
              </div>
            </div>
          </div>

          {/* SECCIÓN 2: CATÁLOGO DE CAZADORES GUARDADOS */}
          <div class="pt-4">
            <div class="flex items-center justify-between mb-2">
              <h4 class="text-xs font-bold uppercase tracking-wider text-slate-400">
                Catálogo de Cazadores Guardados ({catalogoCazadores.length})
              </h4>
              <span class="text-[11px] text-slate-500">Para autocompletar</span>
            </div>

            {catalogoCazadores.length === 0 ? (
              <p class="text-xs text-slate-500 italic">
                Aún no hay nombres guardados. Se guardan automáticamente al añadir cazadores.
              </p>
            ) : (
              <div class="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto p-2 bg-slate-950 rounded-lg border border-slate-800">
                {catalogoCazadores.map((nombre) => (
                  <span
                    key={nombre}
                    class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-800 text-xs text-slate-200 border border-slate-700"
                  >
                    <span>{nombre}</span>
                    <button
                      type="button"
                      onClick={() => onEliminarNombreCatalogo(nombre)}
                      class="text-slate-500 hover:text-red-400 transition"
                      title="Eliminar del catálogo"
                      aria-label={`Eliminar ${nombre} del catálogo`}
                    >
                      ✕
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* SECCIÓN 3: REINICIAR JORNADA */}
          <div class="pt-4">
            <h4 class="text-xs font-bold uppercase tracking-wider text-red-400 mb-1">
              Nueva Jornada
            </h4>
            <p class="text-xs text-slate-400 mb-3">
              Limpia la pizarra actual para iniciar un nuevo día de caza. Las tarifas y cazadores guardados se mantendrán.
            </p>
            <button
              type="button"
              onClick={handleConfirmarReinicio}
              class="w-full py-2.5 px-4 bg-red-950 hover:bg-red-900 border border-red-800 text-red-300 font-semibold text-xs sm:text-sm rounded-lg transition"
            >
              🔄 Iniciar Nueva Jornada (Limpiar Datos)
            </button>
          </div>
        </div>

        {/* Pie del Modal */}
        <div class="p-4 border-t border-slate-800 bg-slate-950 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCerrar}
            class="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-sm rounded-lg transition"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleGuardar}
            class="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold text-sm rounded-lg shadow transition"
          >
            Guardar Cambios
          </button>
        </div>
      </div>
    </div>
  );
}
