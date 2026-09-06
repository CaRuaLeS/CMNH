import { describe, it, expect } from 'vitest';
import {
  redondearA050,
  calcularSubtotalesManos,
  calcularConciliacionTapete,
  calcularCuotaSecretariosPorCazador,
  calcularCuotaBotePorCazador,
  calcularLiquidacionCazador,
  calcularCierreEmpresa
} from '../services/calculations';
import { SesionCaza, Cazador, AjustesTemporada } from '../types';

describe('Motor de Cálculos CazaManager', () => {
  describe('redondearA050', () => {
    it('debe redondear valores al múltiplo de 0,50 € más próximo', () => {
      expect(redondearA050(10.10)).toBe(10.00);
      expect(redondearA050(10.24)).toBe(10.00);
      expect(redondearA050(10.25)).toBe(10.50);
      expect(redondearA050(10.40)).toBe(10.50);
      expect(redondearA050(10.74)).toBe(10.50);
      expect(redondearA050(10.75)).toBe(11.00);
      expect(redondearA050(10.95)).toBe(11.00);
      expect(redondearA050(0)).toBe(0);
    });
  });

  describe('calcularSubtotalesManos', () => {
    it('debe sumar correctamente perdices por mano para cazadores y perros', () => {
      const cazadores: Cazador[] = [
        {
          id: 'c1',
          nombre: 'Carlos',
          perdicesPorMano: [5, 3, 2, 4],
          conejos: 0,
          desplumadas: 0,
          envasadasVacio: 0,
          pagado: false,
          metodoPago: 'efectivo',
        },
        {
          id: 'c2',
          nombre: 'Miguel',
          perdicesPorMano: [2, 4, 1, 3],
          conejos: 0,
          desplumadas: 0,
          envasadasVacio: 0,
          pagado: false,
          metodoPago: 'efectivo',
        },
      ];
      const perrosPorMano = [1, 0, 2, 1];

      const resultado = calcularSubtotalesManos(cazadores, perrosPorMano, 4);

      expect(resultado.subtotalesCazadoresPorMano).toEqual([7, 7, 3, 7]);
      expect(resultado.perrosPorMano).toEqual([1, 0, 2, 1]);
      expect(resultado.totalPerdicesCazadores).toBe(24);
      expect(resultado.totalPerdicesPerros).toBe(4);
      expect(resultado.totalPerdicesGlobal).toBe(28);
    });
  });

  describe('calcularConciliacionTapete', () => {
    const cazadores: Cazador[] = [
      {
        id: 'c1',
        nombre: 'Cazador 1',
        perdicesPorMano: [10, 10, 10, 10], // 40
        conejos: 0,
        desplumadas: 0,
        envasadasVacio: 0,
        pagado: false,
        metodoPago: 'efectivo',
      },
      {
        id: 'c2',
        nombre: 'Cazador 2',
        perdicesPorMano: [10, 10, 10, 10], // 40
        conejos: 0,
        desplumadas: 0,
        envasadasVacio: 0,
        pagado: false,
        metodoPago: 'efectivo',
      },
    ];
    const perros = [2, 2, 2, 2]; // 8

    it('debe calcular diferencia cero cuando el tapete coincide con cazadores + perros', () => {
      const conc = calcularConciliacionTapete(cazadores, perros, 88, 4);
      expect(conc.totalPerdicesCazadores).toBe(80);
      expect(conc.totalPerdicesPerros).toBe(8);
      expect(conc.totalContabilizado).toBe(88);
      expect(conc.diferencia).toBe(0);
      expect(conc.excedentePorCazador).toBe(0);
    });

    it('debe repartir a partes iguales el excedente cuando el tapete es superior', () => {
      // 88 contabilizados, pero en el tapete hay 94 (6 de excedente entre 2 cazadores = 3 cada uno)
      const conc = calcularConciliacionTapete(cazadores, perros, 94, 4);
      expect(conc.diferencia).toBe(6);
      expect(conc.excedentePorCazador).toBe(3);
    });
  });

  describe('calcularCuotaSecretariosPorCazador', () => {
    it('debe dividir el coste total de secretarios entre el número de cazadores con redondeo a 0,50 €', () => {
      // 3 secretarios a 80 € = 240 € entre 6 cazadores = 40.00 €
      expect(calcularCuotaSecretariosPorCazador(3, 80, 6)).toBe(40.00);

      // 3 secretarios a 80 € = 240 € entre 7 cazadores = 34.285 € -> redondeo a 34.50 €
      expect(calcularCuotaSecretariosPorCazador(3, 80, 7)).toBe(34.50);

      // Casos sin secretarios o sin cazadores
      expect(calcularCuotaSecretariosPorCazador(0, 80, 5)).toBe(0);
      expect(calcularCuotaSecretariosPorCazador(3, 80, 0)).toBe(0);
    });
  });

  describe('calcularCuotaBotePorCazador', () => {
    it('debe dividir el bote de propinas entre los cazadores con redondeo a 0,50 €', () => {
      // 100 € entre 4 cazadores = 25.00 €
      expect(calcularCuotaBotePorCazador(100, 4)).toBe(25.00);

      // 100 € entre 3 cazadores = 33.33 € -> redondeo a 33.50 €
      expect(calcularCuotaBotePorCazador(100, 3)).toBe(33.50);

      expect(calcularCuotaBotePorCazador(0, 4)).toBe(0);
    });
  });

  describe('calcularLiquidacionCazador y CierreEmpresa', () => {
    const ajustes: AjustesTemporada = {
      precioPerdiz: 35.00,
      precioConejo: 15.00,
      tarifaSecretarioDia: 80.00,
      precioDesplumado: 1.50,
      precioVacio: 2.50,
    };

    const cazador1: Cazador = {
      id: 'c1',
      nombre: 'Alberto',
      perdicesPorMano: [5, 5, 5, 5], // 20 perdices = 700 €
      conejos: 2,                     // 2 conejos = 30 €
      desplumadas: 10,                // 10 desplumadas = 15 €
      envasadasVacio: 5,              // 5 al vacío = 12.50 €
      pagado: false,
      metodoPago: 'efectivo',
    };

    const cazador2: Cazador = {
      id: 'c2',
      nombre: 'Fernando',
      perdicesPorMano: [5, 5, 5, 5], // 20 perdices = 700 €
      conejos: 0,
      desplumadas: 0,
      envasadasVacio: 0,
      pagado: true,
      metodoPago: 'efectivo',
    };

    const sesion: SesionCaza = {
      id: 's1',
      fecha: '2026-09-06',
      numeroManos: 4,
      cazadores: [cazador1, cazador2],
      perdicesPerrosPorMano: [1, 1, 1, 1], // 4 perros
      conteoFisicoTapete: 48,              // 40 cazadores + 4 perros = 44. Excedente = 4 (2 por cazador)
      numeroSecretarios: 2,                // 2 secretarios * 80 = 160 € / 2 = 80 € por cazador
      botePropinasTotal: 60,               // 60 € / 2 = 30 € por cazador
      ajustes,
    };

    const conciliacion = calcularConciliacionTapete(
      sesion.cazadores,
      sesion.perdicesPerrosPorMano,
      sesion.conteoFisicoTapete,
      sesion.numeroManos
    );

    it('debe calcular la liquidación individual de un cazador correctamente con redondeos', () => {
      const liq = calcularLiquidacionCazador(cazador1, sesion, conciliacion);

      expect(liq.perdicesCobradas).toBe(20);
      expect(liq.importePerdicesCobradas).toBe(700.00);
      expect(liq.excedentePerdices).toBe(2);
      expect(liq.importeExcedentePerdices).toBe(70.00); // 2 * 35 €
      expect(liq.totalPerdicesFacturadas).toBe(22);
      expect(liq.importeTotalPerdices).toBe(770.00);

      expect(liq.conejos).toBe(2);
      expect(liq.importeConejos).toBe(30.00);

      expect(liq.desplumadas).toBe(10);
      expect(liq.importeDesplumadas).toBe(15.00);
      expect(liq.envasadasVacio).toBe(5);
      expect(liq.importeEnvasadasVacio).toBe(12.50);
      expect(liq.importeTotalDespiece).toBe(27.50);

      expect(liq.cuotaSecretarios).toBe(80.00);
      expect(liq.cuotaBotePropinas).toBe(30.00);
      expect(liq.perdicesPerrosExcluidas).toBe(4);

      // Total: 770 (perdices) + 30 (conejos) + 27.50 (despiece) + 80 (secretarios) + 30 (bote) = 937.50 €
      expect(liq.totalAPagar).toBe(937.50);
      expect(liq.metodoPago).toBe('efectivo');
    });

    it('debe calcular el cierre general de empresa correctamente', () => {
      const liq1 = calcularLiquidacionCazador(cazador1, sesion, conciliacion);
      const liq2 = calcularLiquidacionCazador(cazador2, sesion, conciliacion);
      const cierre = calcularCierreEmpresa(sesion, [liq1, liq2]);

      expect(cierre.totalPerdicesFacturadas).toBe(44); // 22 + 22
      expect(cierre.ingresosPerdices).toBe(1540.00);  // 770 + 770
      expect(cierre.ingresosConejos).toBe(30.00);
      expect(cierre.ingresosTotalesServicios).toBe(27.50);
      expect(cierre.ingresosSecretarios).toBe(160.00); // 2 secretarios * 80 €
      expect(cierre.margenNetoEmpresa).toBe(1757.50); // 1540 + 30 + 27.50 + 160
      expect(cierre.gastoTotalSecretarios).toBe(160.00);
      expect(cierre.totalBotePropinas).toBe(60.00);
      expect(cierre.cazadoresPagados).toBe(1);
    });
  });
});
