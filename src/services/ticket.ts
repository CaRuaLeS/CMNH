import { LiquidacionCazador, AjustesTemporada } from '../types';

/** Importe en formato español con dos decimales: 1234.5 -> "1.234,50 €". */
export function formatearEuros(importe: number): string {
  const [entero, decimales] = importe.toFixed(2).split('.');
  return `${entero.replace(/\B(?=(\d{3})+(?!\d))/g, '.')},${decimales} €`;
}

/** Piezas (pueden ser fraccionarias por el excedente) con coma decimal: 1.25 -> "1,25", 1.5 -> "1,5", 2 -> "2". */
export function formatearPiezas(piezas: number): string {
  return piezas.toFixed(2).replace(/\.?0+$/, '').replace('.', ',');
}

function formatearFechaLarga(fechaIso: string): string {
  const [year, month, day] = fechaIso.split('-').map(Number);
  if (!year || !month || !day) return fechaIso;
  return new Date(year, month - 1, day).toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/**
 * Genera el ticket de un cazador en texto plano, pensado para enviarse por
 * WhatsApp, SMS o correo al terminar la jornada. Solo informativo: no
 * recoge si el cazador ha pagado.
 */
export function generarTicketTexto(
  liq: LiquidacionCazador,
  fecha: string,
  ajustes: AjustesTemporada,
  numeroSecretarios: number
): string {
  const lineas: string[] = [
    'CMNH · Ticket de jornada de caza',
    `Fecha: ${formatearFechaLarga(fecha)}`,
    `Cazador: ${liq.nombre}`,
    '',
    `Perdices: ${liq.perdicesCobradas} × ${formatearEuros(ajustes.precioPerdiz)} = ${formatearEuros(
      liq.importePerdicesCobradas
    )}`,
  ];

  if (liq.excedentePerdices > 0) {
    lineas.push(`Derrama del tapete: +${formatearPiezas(liq.excedentePerdices)} = ${formatearEuros(liq.importeExcedentePerdices)}`);
  }
  if (liq.conejos > 0) {
    lineas.push(
      `Conejos: ${liq.conejos} × ${formatearEuros(ajustes.precioConejo)} = ${formatearEuros(liq.importeConejos)}`
    );
  }
  if (liq.desplumadas > 0) {
    lineas.push(
      `Peladas: ${liq.desplumadas} × ${formatearEuros(ajustes.precioDesplumado)} = ${formatearEuros(
        liq.importeDesplumadas
      )}`
    );
  }
  if (liq.envasadasVacio > 0) {
    lineas.push(
      `Peladas + vacío: ${liq.envasadasVacio} × ${formatearEuros(ajustes.precioVacio)} = ${formatearEuros(
        liq.importeEnvasadasVacio
      )}`
    );
  }
  if (liq.cuotaSecretarios > 0) {
    lineas.push(`Secretarios (${numeroSecretarios}, a partes iguales): ${formatearEuros(liq.cuotaSecretarios)}`);
  }
  if (liq.cuotaBotePropinas > 0) {
    lineas.push(`Bote de propinas: ${formatearEuros(liq.cuotaBotePropinas)}`);
  }
  if (liq.cuotaComida > 0) {
    lineas.push(`Comida: ${formatearEuros(liq.cuotaComida)}`);
  }

  lineas.push('────────────', `*TOTAL: ${formatearEuros(liq.totalAPagar)}*`);

  if (liq.perdicesPerrosExcluidas > 0) {
    lineas.push('', `Perros: ${liq.perdicesPerrosExcluidas} piezas en la jornada (no se cobran).`);
  }

  return lineas.join('\n');
}

/**
 * Abre el menú de compartir del móvil (WhatsApp, correo...) con el ticket.
 * Sin menú de compartir, descarga el ticket como archivo .txt.
 */
export async function compartirTicket(texto: string, nombreCazador: string, fecha: string): Promise<void> {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: `Ticket ${nombreCazador}`, text: texto });
      return;
    } catch (err) {
      // El usuario cerró el menú de compartir: no hacer nada más.
      if (err instanceof DOMException && err.name === 'AbortError') return;
    }
  }

  const blob = new Blob([texto], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Ticket_${nombreCazador.replace(/\s+/g, '_')}_${fecha}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
