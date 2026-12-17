import { useState } from 'preact/hooks';
import { AjustesTemporada } from '../types';
import { TAMANO_TABLA_MAX } from '../services/storage';

interface ModalAjustesProps {
  abierto: boolean;
  onCerrar: () => void;
  ajustes: AjustesTemporada;
  onGuardarAjustes: (ajustes: AjustesTemporada) => void;
  catalogoCazadores: string[];
  onEliminarNombreCatalogo: (nombre: string) => void;
  onReiniciarJornada: () => void;
  tamanoTabla: number;
  onCambiarTamanoTabla: (tamano: number) => void;
}

export function ModalAjustes({
  abierto,
  onCerrar,
  ajustes,
  onGuardarAjustes,
  catalogoCazadores,
  onEliminarNombreCatalogo,
  onReiniciarJornada,
  tamanoTabla,
  onCambiarTamanoTabla,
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
    <div class="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-3 bg-slate-900/40">
      <div class="bg-white rounded-t-3xl sm:rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh] pb-[env(safe-area-inset-bottom)]">
        {/* Cabecera del Modal */}
        <div class="p-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 class="text-xl font-extrabold text-slate-900">
              Ajustes
            </h3>
          </div>
          <button
            type="button"
            onClick={onCerrar}
            class="w-11 h-11 text-lg text-slate-600 rounded-xl hover:bg-slate-100 transition" aria-label="Cerrar"
          >
            ✕
          </button>
        </div>

        {/* Contenido scrolleable */}
        <div class="p-4 overflow-y-auto space-y-6 text-base divide-y divide-slate-200">
          {/* NUEVA JORNADA: lo primero al abrir Ajustes */}
          <div>
            <h4 class="text-sm font-bold text-red-700 mb-1">
              Nueva Jornada
            </h4>
            <p class="text-sm text-slate-600 mb-3">
              Limpia la pizarra actual para iniciar un nuevo día de caza. Las tarifas y cazadores guardados se mantendrán.
            </p>
            <button
              type="button"
              onClick={handleConfirmarReinicio}
              class="w-full h-12 px-4 bg-white border-[1.5px] border-red-300 text-red-700 font-semibold text-base rounded-xl transition active:bg-red-50"
            >
              Iniciar Nueva Jornada (Limpiar Datos)
            </button>
          </div>
          {/* TAMAÑO DE LAS TABLAS DE MANOS Y DESPIECE (se aplica al momento) */}
          <div class="pt-4">
            <h4 class="text-sm font-bold text-slate-900 mb-1">Tamaño de las tablas</h4>
            <p class="text-sm text-slate-600 mb-3">Manos y Despiece. No cambia Tapete, Declarado ni Derrama.</p>
            <div class="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onCambiarTamanoTabla(tamanoTabla - 1)}
                disabled={tamanoTabla <= 0}
                aria-label="Reducir tamaño de las tablas"
                class="boton-secundario w-14 text-2xl disabled:opacity-40"
              >
                −
              </button>
              <span class="text-base font-bold text-slate-900 tabular-nums" aria-live="polite">
                {tamanoTabla + 1} de {TAMANO_TABLA_MAX + 1}
              </span>
              <button
                type="button"
                onClick={() => onCambiarTamanoTabla(tamanoTabla + 1)}
                disabled={tamanoTabla >= TAMANO_TABLA_MAX}
                aria-label="Aumentar tamaño de las tablas"
                class="boton-secundario w-14 text-2xl disabled:opacity-40"
              >
                +
              </button>
            </div>
          </div>

          {/* SECCIÓN 1: TARIFAS DE TEMPORADA */}
          <div class="pt-4">
            <h4 class="text-sm font-bold text-perdiz-800 mb-3">
              Tarifas Vigentes de la Temporada
            </h4>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label for="precio-perdiz" class="etiqueta block mb-1">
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
                    class="campo pr-8 text-lg"
                  />
                  <span class="absolute right-3 top-3 text-slate-600 font-bold">€</span>
                </div>
              </div>

              <div>
                <label for="precio-conejo" class="etiqueta block mb-1">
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
                    class="campo pr-8 text-lg"
                  />
                  <span class="absolute right-3 top-3 text-slate-600 font-bold">€</span>
                </div>
              </div>

              <div>
                <label for="tarifa-secretario" class="etiqueta block mb-1">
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
                    class="campo pr-8 text-lg"
                  />
                  <span class="absolute right-3 top-3 text-slate-600 font-bold">€</span>
                </div>
              </div>

              <div>
                <label for="precio-desplumado" class="etiqueta block mb-1">
                  Precio Solo Peladas:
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
                    class="campo pr-8 text-lg"
                  />
                  <span class="absolute right-3 top-3 text-slate-600 font-bold">€</span>
                </div>
              </div>

              <div class="sm:col-span-2">
                <label for="precio-vacio" class="etiqueta block mb-1">
                  Precio Peladas + Envasado al Vacío:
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
                    class="campo pr-8 text-lg"
                  />
                  <span class="absolute right-3 top-3 text-slate-600 font-bold">€</span>
                </div>
              </div>
            </div>
          </div>

          {/* SECCIÓN 2: CATÁLOGO DE CAZADORES GUARDADOS */}
          <div class="pt-4">
            <div class="flex items-center justify-between mb-2">
              <h4 class="text-sm font-bold text-slate-900">
                Catálogo de Cazadores Guardados ({catalogoCazadores.length})
              </h4>
              <span class="text-xs text-slate-600">Para autocompletar</span>
            </div>

            {catalogoCazadores.length === 0 ? (
              <p class="text-sm text-slate-600">
                Aún no hay nombres guardados. Se guardan automáticamente al añadir cazadores.
              </p>
            ) : (
              <div class="flex flex-wrap gap-2 max-h-40 overflow-y-auto p-2 bg-slate-50 rounded-xl border border-slate-200">
                {catalogoCazadores.map((nombre) => (
                  <span
                    key={nombre}
                    class="inline-flex items-center gap-1 pl-3 rounded-full bg-white text-sm font-medium text-slate-900 border border-slate-300"
                  >
                    <span>{nombre}</span>
                    <button
                      type="button"
                      onClick={() => onEliminarNombreCatalogo(nombre)}
                      class="w-9 h-9 text-slate-500 hover:text-red-700 transition"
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

        </div>

        {/* Pie del Modal */}
        <div class="p-4 border-t border-slate-200 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onCerrar}
            class="boton-secundario"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleGuardar}
            class="boton-primario"
          >
            Guardar
          </button>
        </div>
      </div>
    </div>
  );
}
