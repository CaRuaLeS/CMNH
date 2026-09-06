# Plan de Implementación: CazaManager

## Resumen del Proyecto y Arquitectura
Implementación de una Progressive Web Application (PWA) ultra-ligera en Vite + Preact + Tailwind CSS para la gestión completa y offline de jornadas de ojeo de perdices, siguiendo el orden de dependencias definido en [CAPABILITY-MAP.md](file:///D:/Development/huacna/CAPABILITY-MAP.md):
`core-engine` → `matrix-tracker` → `services-pools` → `settlement-export`

---

## Fases de Construcción y Dependencias

```mermaid
graph TD
    Fase0[Fase 0: Inicialización del Proyecto & PWA] --> Fase1[Fase 1: Módulo core-engine & Tests]
    Fase1 --> Fase2[Fase 2: Módulo matrix-tracker]
    Fase1 --> Fase3[Fase 3: Módulo services-pools]
    Fase2 --> Fase4[Fase 4: Módulo settlement-export]
    Fase3 --> Fase4
    Fase4 --> Fase5[Fase 5: Integración Final, PWA Offline & Verificación]
```

### Fase 0: Inicialización del Proyecto & PWA
- Configuración de `package.json`, `vite.config.ts` con `@preact/preset-vite` y `vite-plugin-pwa`.
- Configuración de Tailwind CSS con paleta táctil de alto contraste y purga.
- Configuración de TypeScript (`tsconfig.json`).
- Archivo base `index.html` con meta tags PWA y manifest en español.

### Fase 1: Módulo `core-engine`
- Modelos de datos TypeScript en `src/types/index.ts`.
- Motor de cálculo y redondeo en `src/services/calculations.ts`:
  - `redondearA050`: Redondeo estricto a múltiplos de 0,50 €.
  - Subtotales por mano y exclusión de perros.
  - Conciliación del tapete con reparto equitativo de excedente.
  - Prorrateo de secretarios y propinas a partes iguales.
  - Liquidaciones individuales y cierre P&L de empresa.
- Persistencia local en `src/services/storage.ts`:
  - Guardado/carga de sesión activa en `localStorage`.
  - Catálogo persistente de nombres de cazadores para autocompletado.
  - Tarifas predeterminadas de temporada.
- Suite de pruebas unitarias en `src/tests/calculations.test.ts` con Vitest.

### Fase 2: Módulo `matrix-tracker`
- `Cabecera.tsx`: Título, fecha, conteo de cazadores y selector de pestañas.
- `MatrizManos.tsx`:
  - Entrada de nombre con lista desplegable de sugerencias guardadas.
  - Columnas dinámicas de manos (por defecto 4, botón `+ Añadir Mano`).
  - Celdas numéricas con auto-selección al enfocar.
  - Fila Subtotal Cazadores por cada mano.
  - Fila de Perros directamente debajo del subtotal, marcada como no facturable.
  - Fila o columna de totales individuales de perdices por cazador.
- `BannerConciliacion.tsx`:
  - Entrada directa del conteo del tapete.
  - Visualización reactiva en tiempo real del balance y excedente por cazador.

### Fase 3: Módulo `services-pools`
- `ServiciosYCostes.tsx`:
  - Registro de conejos por cazador.
  - Registro de aves desplumadas y aves al vacío por cazador.
  - Resumen global de aves procesadas para el larder/cocina.
  - Tarjeta de Secretarios: Conteo físico (`numeroSecretarios`) y tarifa diaria $\rightarrow$ Muestra cuota compartida por cazador.
  - Tarjeta de Bote de Propinas: Total bote $\rightarrow$ Muestra cuota compartida por cazador.

### Fase 4: Módulo `settlement-export`
- `LiquidacionView.tsx`:
  - **Pestaña Cuentas Individuales:** Tarjetas desglosadas por cazador (perdices, excedente, conejos, secretarios, propinas, despiece, nota de perros excluidos, método de pago efectivo por defecto, estado de pago).
  - **Pestaña Cierre General Empresa:** Resumen ejecutivo con totales de perdices, conejos, despiece, gasto total en secretarios, bote y margen neto de la jornada.
- `src/services/export.ts`:
  - Generador de CSV en UTF-8 con cabeceras completas de la jornada, desglose de manos, servicios y cuentas individuales y generales.
- `ModalAjustes.tsx`:
  - Configuración de tarifas de temporada (perdiz, conejo, secretario, desplumado, vacío).
  - Gestión de cazadores guardados.
  - Botón de "Iniciar Nueva Jornada" con confirmación.

### Fase 5: Integración Final, PWA Offline & Verificación
- Montaje completo en `src/app.tsx` y `src/main.tsx`.
- Registro del Service Worker para funcionamiento sin conexión.
- Verificación de compilación, peso final del bundle (< 60 KB) y ejecución de suite completa de pruebas.

---

## Puntos de Control y Verificación
- **Control 1 (Core):** Todos los tests de Vitest pasan al 100%, validando el redondeo a 0,50 €, la exclusión de perros y los prorrateos.
- **Control 2 (Pizarra):** La matriz responde instantáneamente, añade manos, autocompleta nombres y actualiza el subtotal de cazadores y la fila de perros.
- **Control 3 (Liquidaciones):** Las cuentas individuales y el cierre general coinciden al céntimo (con redondeo a 0,50 €) y el botón de exportar genera un CSV perfecto.
- **Control 4 (Offline):** La aplicación carga sin conexión de red simulada en DevTools y no pierde datos al recargar.
