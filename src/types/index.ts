export type MetodoPago = 'efectivo' | 'tarjeta' | 'transferencia' | 'pendiente';

export interface AjustesTemporada {
  precioPerdiz: number;        // ej. 35.00 €
  precioConejo: number;        // ej. 15.00 €
  tarifaSecretarioDia: number; // ej. 80.00 €
  precioDesplumado: number;    // ej. 1.50 €
  precioVacio: number;         // ej. 2.50 € (desplumado + vacío)
}

export interface Cazador {
  id: string;
  nombre: string;
  perdicesPorMano: number[];   // e.g. [4, 6, 2, 5]
  conejos: number;             // Total conejos jornada
  desplumadas: number;         // Unidades solo desplumadas
  envasadasVacio: number;      // Unidades desplumadas + envasadas al vacío
  pagado: boolean;
  metodoPago: MetodoPago;      // Por defecto: 'efectivo'
}

export interface SesionCaza {
  id: string;
  fecha: string;               // ISO YYYY-MM-DD
  numeroManos: number;         // Por defecto: 4
  cazadores: Cazador[];
  perdicesPerrosPorMano: number[]; // Capturas de perros (no facturables)
  conteoFisicoTapete: number;  // Conteo total en el tapete / percha
  numeroSecretarios: number;   // Conteo físico de secretarios asistentes
  tarifaSecretarioPersonalizada?: number; // Opcional por jornada
  botePropinasTotal: number;   // Bote total para prorratear
  comidaTotal: number;         // Coste total de la comida, a partes iguales
  ajustes: AjustesTemporada;
}

export interface ConciliacionTapete {
  totalPerdicesCazadores: number;
  totalPerdicesPerros: number;
  totalContabilizado: number;
  conteoFisicoTapete: number;
  diferencia: number;
  excedentePorCazador: number; // Excedente repartido por cazador
}

export interface LiquidacionCazador {
  cazadorId: string;
  nombre: string;
  // Perdices
  perdicesCobradas: number;
  importePerdicesCobradas: number;
  excedentePerdices: number;
  importeExcedentePerdices: number;
  totalPerdicesFacturadas: number;
  importeTotalPerdices: number;
  // Conejos
  conejos: number;
  importeConejos: number;
  // Despiece
  desplumadas: number;
  importeDesplumadas: number;
  envasadasVacio: number;
  importeEnvasadasVacio: number;
  importeTotalDespiece: number;
  // Fondos Compartidos
  cuotaSecretarios: number;
  cuotaBotePropinas: number;
  cuotaComida: number;
  // Perros
  perdicesPerrosExcluidas: number;
  // Total y Pago
  totalAPagar: number;
  pagado: boolean;
  metodoPago: MetodoPago;
}

export interface CierreEmpresa {
  totalPerdicesFacturadas: number;
  ingresosPerdices: number;
  totalConejos: number;
  ingresosConejos: number;
  totalDesplumadas: number;
  ingresosDesplumado: number;
  totalEnvasadasVacio: number;
  ingresosVacio: number;
  ingresosTotalesServicios: number;
  ingresosBrutosCaza: number;
  ingresosBrutosTotales: number;
  // Personal y Bote
  numeroSecretarios: number;
  tarifaSecretario: number;
  ingresosSecretarios: number;
  gastoTotalSecretarios: number;
  totalBotePropinas: number;
  totalComida: number;         // Ingreso de la empresa (entra en el margen)
  // Beneficio / Margen Neto Organizador
  margenNetoEmpresa: number;
  totalCazadores: number;
  cazadoresPagados: number;
}
