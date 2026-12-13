import { TAMANO_TABLA_MAX } from '../services/storage';

/**
 * Clases de los campos numéricos de las tablas de Manos y Despiece según el
 * tamaño elegido en Ajustes. El paso 0 es el mínimo táctil (44 px); se escriben
 * enteras para que Tailwind las detecte.
 */
export const TAMANOS_TABLA: readonly string[] = [
  'w-11 h-11 text-lg',
  'w-[52px] h-[52px] text-xl',
  'w-[60px] h-[60px] text-2xl',
  'w-[68px] h-[68px] text-2xl',
];

export { TAMANO_TABLA_MAX };

export function claseCampoTabla(tamano: number): string {
  return `campo-num ${TAMANOS_TABLA[Math.min(TAMANO_TABLA_MAX, Math.max(0, tamano))]}`;
}
