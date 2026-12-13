import { describe, it, expect } from 'vitest';
import { generarTicketTexto, formatearEuros, formatearPiezas } from '../services/ticket';
import { calcularConciliacionTapete, calcularLiquidacionCazador } from '../services/calculations';
import { SesionCaza, Cazador, AjustesTemporada } from '../types';

const ajustes: AjustesTemporada = {
  precioPerdiz: 35,
  precioConejo: 15,
  tarifaSecretarioDia: 80,
  precioDesplumado: 1.5,
  precioVacio: 2.5,
};

const cazador = (id: string, nombre: string, extra: Partial<Cazador> = {}): Cazador => ({
  id,
  nombre,
  perdicesPorMano: [5, 5, 5, 5],
  conejos: 0,
  desplumadas: 0,
  envasadasVacio: 0,
  pagado: false,
  metodoPago: 'efectivo',
  ...extra,
});

function liquidar(sesion: SesionCaza, idx: number) {
  const conciliacion = calcularConciliacionTapete(
    sesion.cazadores,
    sesion.perdicesPerrosPorMano,
    sesion.conteoFisicoTapete,
    sesion.numeroManos
  );
  return calcularLiquidacionCazador(sesion.cazadores[idx], sesion, conciliacion);
}

describe('Ticket por cazador', () => {
  const sesion: SesionCaza = {
    id: 's1',
    fecha: '2026-09-06',
    numeroManos: 4,
    cazadores: [
      cazador('c1', 'Alberto', { conejos: 2, desplumadas: 10, envasadasVacio: 5, pagado: true }),
      cazador('c2', 'Fernando'),
    ],
    perdicesPerrosPorMano: [1, 1, 1, 1],
    conteoFisicoTapete: 48,
    numeroSecretarios: 2,
    botePropinasTotal: 60,
    comidaTotal: 40,
    ajustes,
  };

  it('formatea importes con coma decimal y euro', () => {
    expect(formatearEuros(12.5)).toBe('12,50 €');
    expect(formatearEuros(0)).toBe('0,00 €');
    expect(formatearEuros(2854)).toBe('2.854,00 €');
    expect(formatearEuros(1234567.5)).toBe('1.234.567,50 €');
  });

  it('formatea piezas fraccionarias con coma decimal y sin ceros sobrantes', () => {
    expect(formatearPiezas(1.25)).toBe('1,25');
    expect(formatearPiezas(1.5)).toBe('1,5');
    expect(formatearPiezas(2)).toBe('2');
    expect(formatearPiezas(0)).toBe('0');
    expect(formatearPiezas(10)).toBe('10');
    expect(formatearPiezas(7.333333)).toBe('7,33');
  });

  it('incluye el desglose completo y el total', () => {
    const liq = liquidar(sesion, 0);
    const texto = generarTicketTexto(liq, sesion.fecha, ajustes, sesion.numeroSecretarios);
    expect(texto).toContain('Cazador: Alberto');
    expect(texto).toContain('Perdices: 20 × 35,00 € = 700,00 €');
    expect(texto).toContain('Derrama del tapete: +2 = 70,00 €');
    expect(texto).toContain('Conejos: 2 × 15,00 € = 30,00 €');
    expect(texto).toContain('Peladas: 10 × 1,50 € = 15,00 €');
    expect(texto).toContain('Peladas + vacío: 5 × 2,50 € = 12,50 €');
    expect(texto).toContain('Secretarios (2, a partes iguales): 80,00 €');
    expect(texto).toContain('Bote de propinas: 30,00 €');
    expect(texto).toContain('Comida: 20,00 €');
    expect(texto).toContain(`*TOTAL: ${formatearEuros(liq.totalAPagar)}*`);
    expect(texto).toContain('Perros: 4 piezas');
  });

  it('omite conceptos a cero y no menciona el estado de pago', () => {
    const liq = liquidar(sesion, 1);
    const texto = generarTicketTexto(liq, sesion.fecha, ajustes, sesion.numeroSecretarios);
    expect(texto).not.toContain('Conejos');
    expect(texto).not.toContain('Peladas');
    expect(texto.toLowerCase()).not.toContain('pagado');
  });
});
