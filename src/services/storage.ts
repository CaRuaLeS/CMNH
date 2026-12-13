import { AjustesTemporada, SesionCaza } from '../types';

const STORAGE_KEY_SESION = 'cazamanager_sesion_activa_v1';
const STORAGE_KEY_CATALOGO = 'cazamanager_catalogo_cazadores_v1';
const STORAGE_KEY_AJUSTES = 'cazamanager_ajustes_temporada_v1';
const STORAGE_KEY_PREFERENCIAS = 'cazamanager_preferencias_v1';

/** Pasos de tamaño de las tablas de Manos y Despiece: 0 (44 px) a 3. */
export const TAMANO_TABLA_MAX = 3;

/** Preferencia de pantalla del operador; no forma parte de la sesión de caza. */
export function cargarTamanoTabla(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PREFERENCIAS);
    const valor = raw ? Number(JSON.parse(raw).tamanoTabla) : 0;
    return Number.isInteger(valor) ? Math.min(TAMANO_TABLA_MAX, Math.max(0, valor)) : 0;
  } catch {
    return 0;
  }
}

export function guardarTamanoTabla(tamano: number): void {
  try {
    localStorage.setItem(STORAGE_KEY_PREFERENCIAS, JSON.stringify({ tamanoTabla: tamano }));
  } catch (err) {
    console.error('Error guardando preferencias en localStorage:', err);
  }
}

export const AJUSTES_POR_DEFECTO: AjustesTemporada = {
  precioPerdiz: 35.00,
  precioConejo: 15.00,
  tarifaSecretarioDia: 80.00,
  precioDesplumado: 1.50,
  precioVacio: 2.50,
};

/**
 * Carga los ajustes de temporada guardados o devuelve los valores por defecto.
 */
export function cargarAjustes(): AjustesTemporada {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_AJUSTES);
    if (!raw) return AJUSTES_POR_DEFECTO;
    return { ...AJUSTES_POR_DEFECTO, ...JSON.parse(raw) };
  } catch {
    return AJUSTES_POR_DEFECTO;
  }
}

/**
 * Guarda los ajustes de temporada en el almacenamiento local.
 */
export function guardarAjustes(ajustes: AjustesTemporada): void {
  try {
    localStorage.setItem(STORAGE_KEY_AJUSTES, JSON.stringify(ajustes));
  } catch (err) {
    console.error('Error guardando ajustes en localStorage:', err);
  }
}

/**
 * Carga el catálogo histórico de nombres de cazadores para autocompletado.
 */
export function cargarCatalogoCazadores(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CATALOGO);
    if (!raw) return [];
    const lista = JSON.parse(raw);
    return Array.isArray(lista) ? lista : [];
  } catch {
    return [];
  }
}

/**
 * Guarda un nombre en el catálogo de cazadores si no existe previamente.
 */
export function guardarNombreEnCatalogo(nombre: string): void {
  const nombreLimpio = nombre.trim();
  if (!nombreLimpio) return;

  try {
    const actual = cargarCatalogoCazadores();
    const yaExiste = actual.some(
      (n) => n.toLowerCase() === nombreLimpio.toLowerCase()
    );
    if (!yaExiste) {
      const nuevoCatalogo = [...actual, nombreLimpio].sort((a, b) =>
        a.localeCompare(b, 'es')
      );
      localStorage.setItem(STORAGE_KEY_CATALOGO, JSON.stringify(nuevoCatalogo));
    }
  } catch (err) {
    console.error('Error guardando en catálogo de cazadores:', err);
  }
}

/**
 * Elimina un nombre del catálogo histórico de cazadores.
 */
export function eliminarNombreDeCatalogo(nombre: string): void {
  try {
    const actual = cargarCatalogoCazadores();
    const filtrado = actual.filter((n) => n !== nombre);
    localStorage.setItem(STORAGE_KEY_CATALOGO, JSON.stringify(filtrado));
  } catch (err) {
    console.error('Error eliminando de catálogo de cazadores:', err);
  }
}

/**
 * Genera una nueva sesión limpia para una jornada de caza.
 */
export function crearNuevaSesion(): SesionCaza {
  const fechaHoy = new Date().toISOString().split('T')[0];
  const ajustes = cargarAjustes();

  return {
    id: `sesion-${Date.now()}`,
    fecha: fechaHoy,
    numeroManos: 4, // Por defecto 4 manos
    cazadores: [],
    perdicesPerrosPorMano: [0, 0, 0, 0],
    conteoFisicoTapete: 0,
    numeroSecretarios: 0,
    botePropinasTotal: 0,
    comidaTotal: 0,
    ajustes,
  };
}

/**
 * Carga la sesión activa actual o crea una nueva si no existe.
 */
export function cargarSesionActiva(): SesionCaza {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SESION);
    if (!raw) {
      const nueva = crearNuevaSesion();
      guardarSesionActiva(nueva);
      return nueva;
    }
    const sesion: SesionCaza = JSON.parse(raw);
    // Asegurar estructura íntegra si faltase algún campo
    if (!Array.isArray(sesion.cazadores)) sesion.cazadores = [];
    if (!Array.isArray(sesion.perdicesPerrosPorMano)) sesion.perdicesPerrosPorMano = [0, 0, 0, 0];
    if (!sesion.numeroManos) sesion.numeroManos = 4;
    if (!sesion.ajustes) sesion.ajustes = cargarAjustes();
    // Sesiones guardadas antes de existir la comida
    if (typeof sesion.comidaTotal !== 'number') sesion.comidaTotal = 0;
    return sesion;
  } catch {
    const nueva = crearNuevaSesion();
    guardarSesionActiva(nueva);
    return nueva;
  }
}

/**
 * Guarda la sesión activa en localStorage.
 */
export function guardarSesionActiva(sesion: SesionCaza): void {
  try {
    localStorage.setItem(STORAGE_KEY_SESION, JSON.stringify(sesion));
  } catch (err) {
    console.error('Error guardando sesión activa en localStorage:', err);
  }
}

/**
 * Reinicia la jornada actual conservando catálogo de cazadores y tarifas de temporada.
 */
export function reiniciarJornada(): SesionCaza {
  const nueva = crearNuevaSesion();
  guardarSesionActiva(nueva);
  return nueva;
}
