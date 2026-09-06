# Lista de Tareas: CazaManager

## Tareas de Implementación

- [x] Task 1: Inicialización del Proyecto PWA Ultra-Ligero
  - Acceptance: Proyecto Vite + Preact + Tailwind CSS + vite-plugin-pwa configurado con scripts `dev`, `build` y `test`. Archivo `index.html` optimizado para móviles y manifest PWA en español.
  - Verify: `npm install` y `npm run build` ejecutan sin errores generando assets.
  - Files: `package.json`, `vite.config.ts`, `tailwind.config.js`, `postcss.config.js`, `tsconfig.json`, `index.html`.

- [x] Task 2: Modelos de Datos, Motor de Cálculos y Pruebas Unitarias (`core-engine`)
  - Acceptance: Tipos TypeScript en español (`AjustesTemporada`, `Cazador`, `SesionCaza`). Funciones de cálculo puro con redondeo a 0,50 € (`redondearA050`), subtotales de manos, exclusión de perros, excedente de tapete, cuota de secretarios compartida, cuota de bote y cierre general. Suite completa de tests unitarios en Vitest.
  - Verify: `npx vitest run` pasa el 100% de los tests unitarios.
  - Files: `src/types/index.ts`, `src/services/calculations.ts`, `src/tests/calculations.test.ts`.

- [x] Task 3: Capa de Persistencia Local y Autocompletado de Cazadores
  - Acceptance: Módulo de almacenamiento `localStorage` para guardar/cargar la sesión en tiempo real, guardar catálogo persistente de nombres de cazadores y gestionar tarifas de temporada predeterminadas.
  - Verify: Tests de almacenamiento y comprobación de persistencia ante recarga.
  - Files: `src/services/storage.ts`.

- [x] Task 4: Componente Cabecera y Navegación
  - Acceptance: Barra superior móvil con fecha de la jornada, total de cazadores activos, selector táctil de pestañas (*Pizarra de Manos*, *Despiece y Costes*, *Liquidación*) e icono de ajustes.
  - Verify: Cambio fluido entre pestañas y visualización de fecha formateada.
  - Files: `src/components/Cabecera.tsx`.

- [x] Task 5: Componente Matriz de Manos y Fila de Perros (`matrix-tracker`)
  - Acceptance: Tabla interactiva con filas de cazadores, autocompletado de nombres guardados, columnas de manos dinámicas (por defecto 4, botón `+ Añadir Mano`), celdas numéricas de selección rápida, fila de Subtotal de Cazadores por mano y fila de Perros no facturable directamente debajo del subtotal.
  - Verify: Comprobación de suma por mano, adición dinámica de nuevas manos y cálculo de totales por fila.
  - Files: `src/components/MatrizManos.tsx`.

- [x] Task 6: Componente Banner de Conciliación del Tapete
  - Acceptance: Entrada directa del conteo físico del tapete con actualización dinámica en tiempo real del total cazadores + perros y el excedente repartido a partes iguales entre los cazadores.
  - Verify: Verificación reactiva al modificar cualquier celda de la matriz o el conteo de tapete sin botones manuales.
  - Files: `src/components/BannerConciliacion.tsx`.

- [x] Task 7: Componente Servicios de Despiece y Costes Compartidos (`services-pools`)
  - Acceptance: Formulario por cazador para registrar conejos, aves desplumadas y aves al vacío con resumen total para cocina/larder. Tarjeta para registrar número físico de secretarios y tarifa diaria con cálculo de cuota por cazador. Tarjeta para registrar bote de propinas total con cuota por cazador.
  - Verify: Comprobación de cuotas compartidas redondeadas a 0,50 € y totales de despiece.
  - Files: `src/components/ServiciosYCostes.tsx`.

- [x] Task 8: Componente de Liquidación Dual y Exportación CSV (`settlement-export`)
  - Acceptance: Vista de liquidación con dos pestañas: 1) Cuentas individuales de cazadores (desglose completo, nota de perros excluidos, método de pago por defecto efectivo, botón pagado); 2) Cierre general de empresa (ingresos por especie y despiece, gasto en secretarios, bote y margen neto). Botón de exportación a CSV en español con formato compatible con Excel.
  - Verify: Comprobación visual de recibos y descarga del archivo CSV con verificación de contenido.
  - Files: `src/components/LiquidacionView.tsx`, `src/services/export.ts`.

- [x] Task 9: Componente Modal de Ajustes y Reseteo de Jornada
  - Acceptance: Modal para configurar precios de temporada (perdiz, conejo, secretario, desplumado, vacío), catálogo de nombres de cazadores guardados y botón "Iniciar Nueva Jornada" con confirmación.
  - Verify: Modificación de precios se refleja instantáneamente en las cuentas de la jornada actual.
  - Files: `src/components/ModalAjustes.tsx`.

- [x] Task 10: Integración Final, Verificación PWA y Walkthrough
  - Acceptance: Ensamblado de todos los componentes en `src/app.tsx` y `src/main.tsx`. Registro del Service Worker PWA. Comprobación de compilación limpia (`npm run build`), tamaño del bundle (< 60 KB) y verificación de funcionamiento 100% offline. Generación de walkthrough.
  - Verify: `npm run build` sin errores, tests en verde y carga offline simulada con éxito.
  - Files: `src/app.tsx`, `src/main.tsx`, `walkthrough.md`.
