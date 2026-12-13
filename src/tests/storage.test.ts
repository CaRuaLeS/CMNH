import { describe, it, expect, beforeEach } from 'vitest';
import {
  cargarAjustes,
  guardarAjustes,
  cargarCatalogoCazadores,
  guardarNombreEnCatalogo,
  eliminarNombreDeCatalogo,
  crearNuevaSesion,
  cargarSesionActiva,
  guardarSesionActiva,
  cargarTamanoTabla,
  guardarTamanoTabla,
  TAMANO_TABLA_MAX,
  AJUSTES_POR_DEFECTO
} from '../services/storage';

// Mock ligero de localStorage para el entorno de test en Node
const store: Record<string, string> = {};
if (typeof globalThis.localStorage === 'undefined') {
  globalThis.localStorage = {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => { store[key] = String(value); },
    removeItem: (key: string) => { delete store[key]; },
    clear: () => { for (const k of Object.keys(store)) delete store[k]; },
    length: 0,
    key: (index: number) => Object.keys(store)[index] ?? null,
  };
}

describe('Capa de Persistencia Local (Storage)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('debe devolver ajustes por defecto cuando no hay datos guardados', () => {
    const ajustes = cargarAjustes();
    expect(ajustes).toEqual(AJUSTES_POR_DEFECTO);
  });

  it('debe guardar y cargar ajustes de temporada modificados', () => {
    const modificados = {
      ...AJUSTES_POR_DEFECTO,
      precioPerdiz: 40.00,
      tarifaSecretarioDia: 90.00,
    };
    guardarAjustes(modificados);
    expect(cargarAjustes()).toEqual(modificados);
  });

  it('debe gestionar el catálogo de nombres de cazadores evitando duplicados', () => {
    expect(cargarCatalogoCazadores()).toEqual([]);

    guardarNombreEnCatalogo('Carlos Gómez');
    guardarNombreEnCatalogo('Alberto Ruiz');
    guardarNombreEnCatalogo('carlos gómez'); // duplicado sin distinguir mayúsculas

    const catalogo = cargarCatalogoCazadores();
    expect(catalogo.length).toBe(2);
    expect(catalogo).toContain('Carlos Gómez');
    expect(catalogo).toContain('Alberto Ruiz');

    eliminarNombreDeCatalogo('Alberto Ruiz');
    expect(cargarCatalogoCazadores()).toEqual(['Carlos Gómez']);
  });

  it('debe crear una sesión por defecto con 4 manos y persistirla', () => {
    const sesion = crearNuevaSesion();
    expect(sesion.numeroManos).toBe(4);
    expect(sesion.perdicesPerrosPorMano).toEqual([0, 0, 0, 0]);

    guardarSesionActiva(sesion);
    const cargada = cargarSesionActiva();
    expect(cargada.id).toBe(sesion.id);
    expect(cargada.comidaTotal).toBe(0);
  });

  it('carga sesiones guardadas antes de la comida con comidaTotal a 0', () => {
    const { comidaTotal: _omitida, ...antigua } = crearNuevaSesion();
    localStorage.setItem('cazamanager_sesion_activa_v1', JSON.stringify({ ...antigua, botePropinasTotal: 40 }));

    const cargada = cargarSesionActiva();
    expect(cargada.comidaTotal).toBe(0);
    expect(cargada.botePropinasTotal).toBe(40);
  });

  it('guarda el tamaño de tabla y lo limita a 0-3', () => {
    expect(cargarTamanoTabla()).toBe(0);
    guardarTamanoTabla(2);
    expect(cargarTamanoTabla()).toBe(2);
    guardarTamanoTabla(9);
    expect(cargarTamanoTabla()).toBe(TAMANO_TABLA_MAX);
  });
});
