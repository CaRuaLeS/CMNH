# Spec: CazaManager (Gestión de Jornadas de Cacería)

## Objective
Construir una aplicación web progresiva (PWA) ultra-ligera y con funcionamiento 100% offline, diseñada específicamente para teléfonos móviles y tablets. Permitirá a un único operador en el campo gestionar de forma ágil y en tiempo real el registro de capturas de una jornada de ojeo de perdices, la exclusión de cobros de perros, la conciliación física del tapete, la gestión de servicios de despiece (desplumado y vacío), el prorrateo de secretarios y propinas a partes iguales, y la emisión instantánea de liquidaciones individuales por cazador y del cierre general de la empresa.

### Supuestos Confirmados
1. La aplicación funciona 100% en cliente (local-first) utilizando `localStorage` para almacenamiento persistente y funcionamiento sin cobertura.
2. Toda la terminología y textos de la interfaz, recibos y exportaciones están 100% en español tradicional de ojeos (*Manos, Puestos, Cazadores, Perros, Tapete, Secretarios, Bote de Propinas, Comida, Peladas, Vacío, Derrama*). En pantalla, tickets y CSV, "Peladas" sustituye a "Desplumado" y "Derrama" a "Excedente"; los identificadores internos conservan los nombres antiguos.
3. Todos los importes monetarios se redondean a múltiplos de 0,50 € (`Math.round(val * 2) / 2`) para facilitar el cobro en efectivo en el campo.
4. El método de pago asignado por defecto a cada cazador es **Efectivo** (`'efectivo'`).
5. El conteo de secretarios (`numeroSecretarios`) es el número físico de secretarios asistentes en la jornada; su coste diario total se prorratea equitativamente entre los cazadores.

---

## Tech Stack & Dependencias
- **Runtime:** Node.js v24+
- **Bundler:** Vite
- **Framework UI:** Preact (~3 KB gzipped) para máxima ligereza y velocidad en dispositivos móviles
- **Estilos:** Tailwind CSS (purgado) con diseño táctil móvil de alto contraste
- **Offline / PWA:** `vite-plugin-pwa` con Service Worker cache-first y manifest web
- **Testing:** Vitest
- **Exportación:** Generador CSV nativo UTF-8 BOM (0 KB dependencias adicionales, compatible directo con Excel)

---

## Commands
```bash
# Desarrollo local
npm run dev

# Ejecutar tests unitarios
npm test

# Compilación para producción (PWA)
npm run build

# Vista previa de la compilación de producción
npm run preview
```

---

## Project Structure
```
huacna/
├── CAPABILITY-MAP.md             # Mapa de capacidades y orden de construcción
├── SPEC-cazamanager.md           # Especificación canónica del sistema
├── index.html                    # Entrada HTML con viewport móvil y manifest PWA
├── package.json                  # Dependencias ultra-ligeras y scripts
├── tsconfig.json                 # Configuración TypeScript estricta
├── vite.config.ts                # Configuración Vite + Preact + PWA
├── tailwind.config.js            # Tema Tailwind optimizado para exteriores
├── postcss.config.js             # Procesador PostCSS
├── src/
│   ├── main.tsx                  # Punto de entrada de la aplicación
│   ├── app.tsx                   # Estado raíz y navegación por pestañas
│   ├── types/
│   │   └── index.ts              # Modelos de datos TypeScript en español
│   ├── services/
│   │   ├── calculations.ts       # Motor matemático puro y reglas de redondeo a 0,50 €
│   │   ├── storage.ts            # Persistencia en localStorage y autocompletado
│   │   └── export.ts             # Exportador de informes CSV/Excel
│   ├── components/
│   │   ├── Cabecera.tsx          # Cabecera con fecha, selector de pestañas y estado
│   │   ├── MatrizManos.tsx       # Matriz de tiradas x cazador, subtotal y fila perros
│   │   ├── BannerConciliacion.tsx# Entrada de tapete y cálculo dinámico de excedente
│   │   ├── ServiciosYCostes.tsx  # Despiece, conejos, secretarios y bote de propinas
│   │   ├── LiquidacionView.tsx   # Recibos individuales y cierre general P&L
│   │   └── ModalAjustes.tsx      # Ajustes de precios y catálogo de cazadores
│   └── tests/
│       └── calculations.test.ts  # Pruebas unitarias completas de cálculos financieros
```

---

## Code Style & Convenciones

### Ejemplo Canónico: Funciones de Cálculo Puras con Redondeo
```typescript
/**
 * Redondea cualquier importe monetario al múltiplo de 0,50 € más próximo.
 * Ejemplos: 34.15 -> 34.00, 34.35 -> 34.50, 34.75 -> 35.00
 */
export function redondearA050(importe: number): number {
  return Math.round(importe * 2) / 2;
}

/**
 * Calcula la cuota individual de secretarios compartida entre los cazadores.
 */
export function calcularCuotaSecretariosPorCazador(
  numeroSecretarios: number,
  tarifaDiaria: number,
  totalCazadores: number
): number {
  if (totalCazadores <= 0 || numeroSecretarios <= 0) return 0;
  const totalCoste = numeroSecretarios * tarifaDiaria;
  return redondearA050(totalCoste / totalCazadores);
}
```

### Convenciones de UI y Accesibilidad Táctil
- Todas las celdas numéricas tendrán un tamaño táctil mínimo de `44px` de alto (`h-11`).
- Los `inputs` numéricos seleccionarán su contenido automáticamente al recibir el foco (`onFocus={(e) => e.currentTarget.select()}`) para permitir sobrescribir valores de inmediato sin necesidad de borrar.
- Tema claro de alto contraste (tarjetas blancas, texto casi negro, acentos en verde, ámbar y azul) legible bajo la luz directa del sol.
- Navegación con barra inferior de 4 botones (Manos, Despiece, Cuentas, Ajustes) y botón de acción flotante; respeta las zonas seguras del móvil (muesca y barra de inicio).
- La app es informativa: no registra si un cazador ha pagado. Al final de la jornada, cada cuenta se envía al cazador como ticket de texto desde el menú de compartir del móvil.

---

## Testing Strategy
- **Framework:** Vitest para pruebas unitarias rápidas sin navegador.
- **Ubicación:** `src/tests/calculations.test.ts`.
- **Casos de prueba obligatorios:**
  1. `redondearA050`: Precisión en límites (0.24 -> 0.00, 0.25 -> 0.50, 0.74 -> 0.50, 0.75 -> 1.00).
  2. `calcularSubtotalesManos`: Suma correcta de perdices por mano excluyendo perros.
  3. `calcularConciliacionTapete`:
     - Caso tapete = cazadores + perros (excedente = 0).
     - Caso tapete > cazadores + perros (reparto equitativo del excedente entre cazadores).
     - Exclusión de perros en la facturación a los cazadores.
  4. `calcularCuotaSecretariosPorCazador`: Prorrateo exacto de la cuadrilla de secretarios redondeado a 0,50 €.
  5. `calcularCuotaBotePorCazador`: Prorrateo equitativo del bote de propinas redondeado a 0,50 €. `calcularCuotaComidaPorCazador` reparte la comida (`comidaTotal`) del mismo modo.
  6. `calcularCuentaCazador`: Desglose completo (perdices, excedente, conejos, secretarios, propinas, desplumado, vacío, método de pago por defecto efectivo).
  7. `calcularCierreEmpresa`: Ingresos brutos, gasto de secretarios, bote y margen neto. La comida es ingreso de la empresa (suma de las cuotas cobradas): entra en los ingresos y en el margen neto. El bote no entra en el margen.
  8. Casos límite: 0 cazadores, 0 manos, valores vacíos.

---

## Boundaries
- **Always:**
  - Redondear todos los importes calculados al múltiplo de 0,50 € más próximo.
  - Mantener todos los textos visibles, botones y recibos en español.
  - Asignar el método de pago por defecto `'efectivo'`.
  - Guardar el estado en `localStorage` ante cualquier cambio de valor.
  - Asegurar que la fila de Perros se compute para el balance del tapete pero nunca se cobre a ningún cazador.
- **Ask First:**
  - Añadir librerías npm pesadas o cambiar la estructura de datos establecida.
- **Never:**
  - Requerir conexión a internet o backend en la nube para el funcionamiento normal.
  - Permitir números negativos en el conteo de piezas o manos.
  - Cargar frameworks pesados que inflen el paquete por encima de 100 KB.

---

## Success Criteria
- [ ] La aplicación compila con cero errores de TypeScript y emite un bundle PWA inferior a 60 KB.
- [ ] El 100% de las pruebas unitarias pasan en Vitest.
- [ ] La aplicación se instala y carga en modo offline en navegadores móviles.
- [ ] La matriz de manos permite añadir cazadores, autocompletar nombres previos, añadir manos y ver la fila de subtotales y la fila de perros.
- [ ] El tapete calcula en tiempo real el excedente y lo divide a partes iguales entre los cazadores.
- [ ] Los secretarios, el bote de propinas y la comida se dividen a partes iguales y se redondean a 0,50 €.
- [ ] Se puede consultar la cuenta de cada cazador y el cierre general de la empresa, y exportar un archivo CSV legible en Excel con un solo clic.

---

## Open Questions
- Ninguna pregunta pendiente. Todos los requerimientos de dominio, idioma, redondeo y arquitectura han sido definidos y acordados.
