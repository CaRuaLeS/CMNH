import type {
  Cazador,
  SesionCaza,
  ConciliacionTapete,
  LiquidacionCazador,
  CierreEmpresa
} from '../types';

/**
 * Redondea cualquier importe monetario al múltiplo de 0,50 € más próximo.
 * Ejemplos:
 * 34.15 -> 34.00
 * 34.25 -> 34.50
 * 34.70 -> 34.50
 * 34.75 -> 35.00
 */
export function redondearA050(importe: number): number {
  if (isNaN(importe) || !isFinite(importe)) return 0;
  return Math.round(importe * 2) / 2;
}

/**
 * Perdices del tapete que aún no tienen despiece asignado (Peladas o
 * Peladas + vacío). Negativo si se ha asignado más de lo que hay en el tapete.
 * Solo cuenta piezas: las que quedan sin tocar no se cobran.
 */
export function calcularPendienteDespiece(totalBase: number, cazadores: Cazador[]): number {
  const asignadas = cazadores.reduce(
    (acc, c) => acc + (c.desplumadas || 0) + (c.envasadasVacio || 0),
    0
  );
  return Math.max(0, totalBase || 0) - asignadas;
}

/**
 * Calcula los subtotales de perdices por mano para cazadores y para perros.
 */
export function calcularSubtotalesManos(
  cazadores: Cazador[],
  perdicesPerros: number[],
  numeroManos: number
): {
  subtotalesCazadoresPorMano: number[];
  perrosPorMano: number[];
  totalPerdicesCazadores: number;
  totalPerdicesPerros: number;
  totalPerdicesGlobal: number;
} {
  const subtotalesCazadoresPorMano: number[] = Array(numeroManos).fill(0);
  const perrosPorMano: number[] = Array(numeroManos).fill(0);

  // Sumar perdices de cada cazador en cada mano
  for (let m = 0; m < numeroManos; m++) {
    let sumaMano = 0;
    for (const c of cazadores) {
      sumaMano += (c.perdicesPorMano && c.perdicesPorMano[m]) || 0;
    }
    subtotalesCazadoresPorMano[m] = sumaMano;
    perrosPorMano[m] = (perdicesPerros && perdicesPerros[m]) || 0;
  }

  const totalPerdicesCazadores = subtotalesCazadoresPorMano.reduce((acc, curr) => acc + curr, 0);
  const totalPerdicesPerros = perrosPorMano.reduce((acc, curr) => acc + curr, 0);
  const totalPerdicesGlobal = totalPerdicesCazadores + totalPerdicesPerros;

  return {
    subtotalesCazadoresPorMano,
    perrosPorMano,
    totalPerdicesCazadores,
    totalPerdicesPerros,
    totalPerdicesGlobal,
  };
}

/**
 * Concilia en tiempo real el conteo físico del tapete frente al total registrado.
 * Si el tapete es mayor que lo declarado (cazadores + perros), se genera un excedente
 * que se reparte a partes iguales entre todos los cazadores.
 */
export function calcularConciliacionTapete(
  cazadores: Cazador[],
  perdicesPerros: number[],
  conteoFisicoTapete: number,
  numeroManos: number
): ConciliacionTapete {
  const { totalPerdicesCazadores, totalPerdicesPerros } = calcularSubtotalesManos(
    cazadores,
    perdicesPerros,
    numeroManos
  );

  const totalContabilizado = totalPerdicesCazadores + totalPerdicesPerros;
  const fisico = Math.max(0, conteoFisicoTapete || 0);
  const diferencia = fisico - totalContabilizado;

  let excedentePorCazador = 0;
  if (diferencia > 0 && cazadores.length > 0) {
    excedentePorCazador = diferencia / cazadores.length;
  }

  return {
    totalPerdicesCazadores,
    totalPerdicesPerros,
    totalContabilizado,
    conteoFisicoTapete: fisico,
    diferencia,
    excedentePorCazador,
  };
}

/**
 * Calcula la cuota individual de secretarios compartida entre todos los cazadores.
 */
export function calcularCuotaSecretariosPorCazador(
  numeroSecretarios: number,
  tarifaDiaria: number,
  totalCazadores: number
): number {
  if (totalCazadores <= 0 || numeroSecretarios <= 0 || tarifaDiaria <= 0) return 0;
  const costeTotal = numeroSecretarios * tarifaDiaria;
  return redondearA050(costeTotal / totalCazadores);
}

/**
 * Calcula la cuota individual del bote de propinas compartida entre todos los cazadores.
 */
export function calcularCuotaBotePorCazador(
  boteTotal: number,
  totalCazadores: number
): number {
  if (totalCazadores <= 0 || boteTotal <= 0) return 0;
  return redondearA050(boteTotal / totalCazadores);
}

/**
 * Calcula la cuota individual de la comida, a partes iguales entre todos los cazadores
 * y redondeada a 0,50 € (mismo reparto que el bote).
 */
export function calcularCuotaComidaPorCazador(
  comidaTotal: number,
  totalCazadores: number
): number {
  return calcularCuotaBotePorCazador(comidaTotal, totalCazadores);
}

/**
 * Calcula la cuenta / liquidación individual para un cazador.
 */
export function calcularLiquidacionCazador(
  cazador: Cazador,
  sesion: SesionCaza,
  conciliacion: ConciliacionTapete
): LiquidacionCazador {
  const precioPerdiz = sesion.ajustes.precioPerdiz || 0;
  const precioConejo = sesion.ajustes.precioConejo || 0;
  const precioDesplumado = sesion.ajustes.precioDesplumado || 0;
  const precioVacio = sesion.ajustes.precioVacio || 0;
  const tarifaSecretario =
    sesion.tarifaSecretarioPersonalizada ?? sesion.ajustes.tarifaSecretarioDia;

  // Perdices cobradas directamente
  const perdicesCobradas = (cazador.perdicesPorMano || []).reduce((acc, v) => acc + (v || 0), 0);
  const importePerdicesCobradas = redondearA050(perdicesCobradas * precioPerdiz);

  // Excedente de perdices repartido del tapete
  const excedentePerdices = conciliacion.excedentePorCazador || 0;
  const importeExcedentePerdices = redondearA050(excedentePerdices * precioPerdiz);

  const totalPerdicesFacturadas = perdicesCobradas + excedentePerdices;
  const importeTotalPerdices = redondearA050(importePerdicesCobradas + importeExcedentePerdices);

  // Conejos
  const conejos = cazador.conejos || 0;
  const importeConejos = redondearA050(conejos * precioConejo);

  // Despiece
  const desplumadas = cazador.desplumadas || 0;
  const importeDesplumadas = redondearA050(desplumadas * precioDesplumado);

  const envasadasVacio = cazador.envasadasVacio || 0;
  const importeEnvasadasVacio = redondearA050(envasadasVacio * precioVacio);

  const importeTotalDespiece = redondearA050(importeDesplumadas + importeEnvasadasVacio);

  // Fondos Compartidos
  const totalCazadores = sesion.cazadores.length;
  const cuotaSecretarios = calcularCuotaSecretariosPorCazador(
    sesion.numeroSecretarios,
    tarifaSecretario,
    totalCazadores
  );
  const cuotaBotePropinas = calcularCuotaBotePorCazador(
    sesion.botePropinasTotal,
    totalCazadores
  );
  const cuotaComida = calcularCuotaComidaPorCazador(sesion.comidaTotal || 0, totalCazadores);

  // Total final a pagar por el cazador
  const totalAPagar = redondearA050(
    importeTotalPerdices +
    importeConejos +
    importeTotalDespiece +
    cuotaSecretarios +
    cuotaBotePropinas +
    cuotaComida
  );

  return {
    cazadorId: cazador.id,
    nombre: cazador.nombre,
    perdicesCobradas,
    importePerdicesCobradas,
    excedentePerdices,
    importeExcedentePerdices,
    totalPerdicesFacturadas,
    importeTotalPerdices,
    conejos,
    importeConejos,
    desplumadas,
    importeDesplumadas,
    envasadasVacio,
    importeEnvasadasVacio,
    importeTotalDespiece,
    cuotaSecretarios,
    cuotaBotePropinas,
    cuotaComida,
    perdicesPerrosExcluidas: conciliacion.totalPerdicesPerros,
    totalAPagar,
    pagado: cazador.pagado || false,
    metodoPago: cazador.metodoPago || 'efectivo',
  };
}

/**
 * Calcula el Cierre General de la Empresa (P&L del organizador de la jornada).
 */
export function calcularCierreEmpresa(
  sesion: SesionCaza,
  liquidaciones: LiquidacionCazador[]
): CierreEmpresa {
  const totalPerdicesFacturadas = liquidaciones.reduce((acc, l) => acc + l.totalPerdicesFacturadas, 0);
  const ingresosPerdices = liquidaciones.reduce((acc, l) => acc + l.importeTotalPerdices, 0);

  const totalConejos = liquidaciones.reduce((acc, l) => acc + l.conejos, 0);
  const ingresosConejos = liquidaciones.reduce((acc, l) => acc + l.importeConejos, 0);

  const totalDesplumadas = liquidaciones.reduce((acc, l) => acc + l.desplumadas, 0);
  const ingresosDesplumado = liquidaciones.reduce((acc, l) => acc + l.importeDesplumadas, 0);

  const totalEnvasadasVacio = liquidaciones.reduce((acc, l) => acc + l.envasadasVacio, 0);
  const ingresosVacio = liquidaciones.reduce((acc, l) => acc + l.importeEnvasadasVacio, 0);

  const ingresosTotalesServicios = redondearA050(ingresosDesplumado + ingresosVacio);
  const ingresosBrutosCaza = redondearA050(ingresosPerdices + ingresosConejos);

  const totalBotePropinas = sesion.botePropinasTotal || 0;

  const tarifaSecretario =
    sesion.tarifaSecretarioPersonalizada ?? sesion.ajustes.tarifaSecretarioDia;
  const ingresosSecretarios = redondearA050((sesion.numeroSecretarios || 0) * tarifaSecretario);
  const gastoTotalSecretarios = ingresosSecretarios;

  // La comida es ingreso de la empresa: lo cobrado a los cazadores (suma de sus cuotas)
  const totalComida = redondearA050(liquidaciones.reduce((acc, l) => acc + l.cuotaComida, 0));

  // Los ingresos brutos totales facturados
  const ingresosBrutosTotales = redondearA050(
    ingresosBrutosCaza + ingresosTotalesServicios + ingresosSecretarios + totalComida + totalBotePropinas
  );

  // Margen neto del organizador (Caza + Despiece + Secretarios + Comida); el bote no es de la empresa
  const margenNetoEmpresa = redondearA050(
    ingresosBrutosCaza + ingresosTotalesServicios + ingresosSecretarios + totalComida
  );

  const cazadoresPagados = liquidaciones.filter((l) => l.pagado).length;

  return {
    totalPerdicesFacturadas,
    ingresosPerdices: redondearA050(ingresosPerdices),
    totalConejos,
    ingresosConejos: redondearA050(ingresosConejos),
    totalDesplumadas,
    ingresosDesplumado: redondearA050(ingresosDesplumado),
    totalEnvasadasVacio,
    ingresosVacio: redondearA050(ingresosVacio),
    ingresosTotalesServicios,
    ingresosBrutosCaza,
    ingresosBrutosTotales,
    numeroSecretarios: sesion.numeroSecretarios || 0,
    tarifaSecretario,
    ingresosSecretarios,
    gastoTotalSecretarios: redondearA050(gastoTotalSecretarios),
    totalBotePropinas: redondearA050(totalBotePropinas),
    totalComida,
    margenNetoEmpresa,
    totalCazadores: sesion.cazadores.length,
    cazadoresPagados,
  };
}
