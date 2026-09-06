import { SesionCaza, LiquidacionCazador, CierreEmpresa } from '../types';

/**
 * Genera y descarga un archivo CSV con formato UTF-8 BOM y delimitador ';'
 * compatible directamente con Excel en español.
 */
export function exportarSesionACSV(
  sesion: SesionCaza,
  liquidaciones: LiquidacionCazador[],
  cierre: CierreEmpresa
): void {
  const lineas: string[] = [];

  // Función de escape para CSV con delimitador ';'
  const esc = (val: string | number | undefined | null) => {
    if (val === undefined || val === null) return '""';
    const str = String(val).replace(/"/g, '""');
    return `"${str}"`;
  };

  const fmtMoneda = (val: number) => {
    return val.toFixed(2).replace('.', ',') + ' €';
  };

  // 1. CABECERA GENERAL DE LA JORNADA
  lineas.push(esc('CAZAMANAGER - INFORME OFICIAL DE JORNADA DE CAZA'));
  lineas.push(`${esc('Fecha de la jornada')};${esc(sesion.fecha)}`);
  lineas.push(`${esc('Total de Cazadores')};${esc(sesion.cazadores.length)}`);
  lineas.push(`${esc('Número de Manos')};${esc(sesion.numeroManos)}`);
  lineas.push('');

  // 2. RESUMEN EJECUTIVO / CIERRE DE EMPRESA
  lineas.push(esc('CIERRE GENERAL DE LA EMPRESA (P&L ORGANIZADOR)'));
  lineas.push(
    `${esc('Concepto')};${esc('Unidades')};${esc('Precio Unitario')};${esc('Importe Total')}`
  );
  lineas.push(
    `${esc('Perdices facturadas (Cobradas + Excedente)')};${esc(
      cierre.totalPerdicesFacturadas
    )};${esc(fmtMoneda(sesion.ajustes.precioPerdiz))};${esc(
      fmtMoneda(cierre.ingresosPerdices)
    )}`
  );
  lineas.push(
    `${esc('Conejos')};${esc(cierre.totalConejos)};${esc(
      fmtMoneda(sesion.ajustes.precioConejo)
    )};${esc(fmtMoneda(cierre.ingresosConejos))}`
  );
  lineas.push(
    `${esc('Solo Desplumado')};${esc(cierre.totalDesplumadas)};${esc(
      fmtMoneda(sesion.ajustes.precioDesplumado)
    )};${esc(fmtMoneda(cierre.ingresosDesplumado))}`
  );
  lineas.push(
    `${esc('Desplumado + Envasado al Vacío')};${esc(cierre.totalEnvasadasVacio)};${esc(
      fmtMoneda(sesion.ajustes.precioVacio)
    )};${esc(fmtMoneda(cierre.ingresosVacio))}`
  );
  lineas.push(
    `${esc('Ingresos Brutos Caza y Despiece')};;;${esc(
      fmtMoneda(cierre.ingresosBrutosCaza + cierre.ingresosTotalesServicios)
    )}`
  );
  lineas.push(
    `${esc('Pago a Secretarios (Gasto personal)')};${esc(
      cierre.numeroSecretarios + ' secretarios'
    )};${esc(
      fmtMoneda(
        sesion.tarifaSecretarioPersonalizada ?? sesion.ajustes.tarifaSecretarioDia
      )
    )};${esc('-' + fmtMoneda(cierre.gastoTotalSecretarios))}`
  );
  lineas.push(
    `${esc('Bote de Propinas Repartido')};;;${esc(
      fmtMoneda(cierre.totalBotePropinas)
    )}`
  );
  lineas.push(
    `${esc('BENEFICIO NETO ORGANIZADOR')};;;${esc(
      fmtMoneda(cierre.margenNetoEmpresa)
    )}`
  );
  lineas.push('');

  // 3. PIZARRA DE MANOS (REGISTRO DE PERDICES)
  lineas.push(esc('PIZARRA DE MANOS - PERDICES'));
  const cabeceraManos = [esc('Cazador')];
  for (let i = 1; i <= sesion.numeroManos; i++) {
    cabeceraManos.push(esc(`Mano ${i}`));
  }
  cabeceraManos.push(esc('Total Cobradas'));
  lineas.push(cabeceraManos.join(';'));

  // Filas de cazadores
  for (const c of sesion.cazadores) {
    const fila = [esc(c.nombre)];
    let totalC = 0;
    for (let m = 0; m < sesion.numeroManos; m++) {
      const v = (c.perdicesPorMano && c.perdicesPorMano[m]) || 0;
      totalC += v;
      fila.push(esc(v));
    }
    fila.push(esc(totalC));
    lineas.push(fila.join(';'));
  }

  // Fila Subtotal Cazadores
  const filaSubtotales = [esc('SUBTOTAL CAZADORES')];
  let subtotalGlobal = 0;
  for (let m = 0; m < sesion.numeroManos; m++) {
    let s = 0;
    for (const c of sesion.cazadores) {
      s += (c.perdicesPorMano && c.perdicesPorMano[m]) || 0;
    }
    subtotalGlobal += s;
    filaSubtotales.push(esc(s));
  }
  filaSubtotales.push(esc(subtotalGlobal));
  lineas.push(filaSubtotales.join(';'));

  // Fila Perros
  const filaPerros = [esc('PERROS (NO FACTURABLE)')];
  let perrosGlobal = 0;
  for (let m = 0; m < sesion.numeroManos; m++) {
    const p = (sesion.perdicesPerrosPorMano && sesion.perdicesPerrosPorMano[m]) || 0;
    perrosGlobal += p;
    filaPerros.push(esc(p));
  }
  filaPerros.push(esc(perrosGlobal));
  lineas.push(filaPerros.join(';'));

  // Conciliación de Tapete
  lineas.push('');
  lineas.push(esc('CONCILIACIÓN FÍSICA DEL TAPETE'));
  lineas.push(`${esc('Total Contabilizado (Cazadores + Perros)')};${esc(subtotalGlobal + perrosGlobal)}`);
  lineas.push(`${esc('Conteo Físico Real en Tapete')};${esc(sesion.conteoFisicoTapete)}`);
  const dif = (sesion.conteoFisicoTapete || 0) - (subtotalGlobal + perrosGlobal);
  lineas.push(`${esc('Diferencia / Excedente')};${esc(dif > 0 ? `+${dif}` : dif)}`);
  if (dif > 0 && sesion.cazadores.length > 0) {
    lineas.push(
      `${esc('Excedente repartido por cazador')};${esc(
        (dif / sesion.cazadores.length).toFixed(2)
      )}`
    );
  }
  lineas.push('');

  // 4. LIQUIDACIÓN DETALLADA POR CAZADOR
  lineas.push(esc('LIQUIDACIÓN INDIVIDUAL POR CAZADOR'));
  lineas.push(
    [
      esc('Cazador'),
      esc('Perdices Cobradas'),
      esc('Importe Perdices (€)'),
      esc('Excedente Perdices'),
      esc('Importe Excedente (€)'),
      esc('Conejos'),
      esc('Importe Conejos (€)'),
      esc('Desplumadas'),
      esc('Importe Desplumado (€)'),
      esc('Vacío'),
      esc('Importe Vacío (€)'),
      esc('Cuota Secretarios (€)'),
      esc('Cuota Bote (€)'),
      esc('TOTAL A PAGAR (€)'),
      esc('Estado de Pago'),
      esc('Método de Pago'),
    ].join(';')
  );

  for (const l of liquidaciones) {
    lineas.push(
      [
        esc(l.nombre),
        esc(l.perdicesCobradas),
        esc(fmtMoneda(l.importePerdicesCobradas)),
        esc(l.excedentePerdices.toFixed(2)),
        esc(fmtMoneda(l.importeExcedentePerdices)),
        esc(l.conejos),
        esc(fmtMoneda(l.importeConejos)),
        esc(l.desplumadas),
        esc(fmtMoneda(l.importeDesplumadas)),
        esc(l.envasadasVacio),
        esc(fmtMoneda(l.importeEnvasadasVacio)),
        esc(fmtMoneda(l.cuotaSecretarios)),
        esc(fmtMoneda(l.cuotaBotePropinas)),
        esc(fmtMoneda(l.totalAPagar)),
        esc(l.pagado ? 'PAGADO' : 'PENDIENTE'),
        esc(l.metodoPago.toUpperCase()),
      ].join(';')
    );
  }

  // Generar blob con UTF-8 BOM
  const contenido = '\uFEFF' + lineas.join('\r\n');
  const blob = new Blob([contenido], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `CazaManager_Jornada_${sesion.fecha}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
