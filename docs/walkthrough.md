# Walkthrough: CazaManager (Gestión de Cacería y Ojeos)

Se ha implementado con éxito la aplicación web progresiva (PWA) **CazaManager**, diseñada para funcionar con la máxima ligereza en teléfonos móviles y tablets, 100% offline, para la gestión integral de jornadas de ojeo de perdices.

---

## 🚀 Arquitectura y Ligereza Móvil

- **Ultra-Ligera:** Todo el paquete empaquetado y comprimido para descarga móvil ocupa tan solo **~23 KB gzipped** (HTML, CSS y JS combinados), lo que permite una descarga instantánea incluso con conexiones 2G/3G débiles en el campo.
- **PWA & Modo Offline:** Configurada con Service Worker cache-first (`vite-plugin-pwa`) y Web App Manifest en español, permitiendo pulsar *"Añadir a la pantalla de inicio"* en iOS o Android y funcionar sin cobertura ni servidores remotos.
- **Persistencia Reactiva:** Todos los cambios en la matriz, despieces, secretarios y ajustes se guardan automáticamente en `localStorage`.

---

## 🎯 Características Implementadas

### 1. Pizarra de Manos (`MatrizManos.tsx` y `BannerConciliacion.tsx`)
- **Autocompletado de Cazadores:** Guarda en almacenamiento local los nombres de los cazadores a medida que se introducen, ofreciendo sugerencias rápidas en futuras jornadas.
- **Manos Dinámicas:** Configuración por defecto de 4 manos, con botones para añadir (`+ Añadir Mano`) o quitar manos dinámicamente.
- **Entrada Táctil Rápida:** Celdas numéricas de tamaño táctil (`min-h-[44px]`) con auto-selección de texto al enfocar para sustituir el número sin tener que borrar.
- **Fila Subtotal Cazadores:** Suma en tiempo real las perdices cobradas por todos los cazadores en cada mano.
- **Fila Perros (🐕 No Facturable):** Ubicada inmediatamente debajo del subtotal de cazadores. Registra las piezas cobradas por los perros para cuadrar el tapete, pero **nunca se cobran a ningún cazador**.
- **Conciliación en Vivo del Tapete:** Entrada directa del recuento físico real (*tapete / percha*). Si hay más piezas físicas que las declaradas, calcula y reparte el excedente a partes iguales entre todos los cazadores.

### 2. Servicios de Despiece y Costes Compartidos (`ServiciosYCostes.tsx`)
- **Conejos:** Conteo total de la jornada por cazador.
- **Despiece Larder:** Registro de unidades de *Solo Desplumado* y *Desplumado + Envasado al Vacío* por cazador, con métricas globales para cocina.
- **Equipo de Secretarios:** Entrada del número físico de secretarios asistentes y su tarifa diaria. El coste total se prorratea equitativamente a partes iguales entre todos los cazadores.
- **Bote de Propinas:** Entrada del bote global recogido, dividido equitativamente entre los cazadores.

### 3. Liquidaciones y Cierre General (`LiquidacionView.tsx`)
- **Redondeo Estricto a 0,50 €:** Todos los importes finales y cuotas compartidas se redondean al múltiplo de 0,50 € más próximo (`Math.round(val * 2) / 2`).
- **Método de Pago por Defecto Efectivo:** Cada ficha de cazador se inicializa en `efectivo`, con selector para `tarjeta`, `transferencia` o `pendiente`.
- **Ficha Desglosada por Cazador:**
  - Perdices cobradas + Excedente del tapete.
  - Conejos.
  - Servicios de desplumado y envasado al vacío.
  - Cuota compartida de Secretarios.
  - Cuota compartida de Propinas.
  - Nota informativa confirmando la exclusión del cobro de las capturas de los perros.
  - Botón de estado: *"Marcar como Pagado"*.
- **Cierre General de Empresa (P&L):**
  - Ingresos brutos desglosados (perdices, conejos, despiece).
  - Gastos de cuadrilla de secretarios.
  - Bote de propinas.
  - Beneficio / Margen neto del organizador.
  - Barra de progreso de cazadores que han abonado su cuenta.
- **Exportación a CSV / Excel:** Descarga instantánea de un informe oficial con formato UTF-8 BOM y delimitador `;` compatible 100% con Microsoft Excel.

### 4. Ajustes de Temporada (`ModalAjustes.tsx`)
- Modal para editar en cualquier momento los precios de temporada (perdiz, conejo, tarifa secretario, desplumado, vacío).
- Gestión del catálogo histórico de cazadores (visualizar y borrar nombres).
- Botón *"Iniciar Nueva Jornada"* con confirmación para limpiar los datos del día conservando tarifas y nombres guardados.

---

## 🧪 Verificación y Pruebas Realizadas

### 1. Pruebas Unitarias Automatizadas (Vitest)
Se ejecutaron las pruebas unitarias completas con resultado 100% satisfactorio:
```bash
✓ src/tests/calculations.test.ts (8 tests)
  - Redondeo a 0,50 € en límites (0.24 -> 0.00, 0.25 -> 0.50, 0.74 -> 0.50, 0.75 -> 1.00)
  - Subtotales de manos para cazadores y perros
  - Conciliación del tapete con reparto equitativo de excedente
  - Reparto de secretarios entre cazadores redondeado a 0,50 €
  - Reparto de bote de propinas redondeado a 0,50 €
  - Liquidación individual de cazador con exclusión de perros y pago en efectivo
  - Cierre general de empresa y cálculo de margen neto
✓ src/tests/storage.test.ts (4 tests)
  - Carga y guardado de ajustes de temporada
  - Gestión y deduplicación del catálogo de cazadores
  - Creación y persistencia de sesión por defecto con 4 manos

Test Files: 2 passed (2)
Tests:      12 passed (12)
```

### 2. Verificación de Compilación de Producción (`npm run build`)
- TypeScript compilado con cero errores bajo `strict: true`.
- Service Worker generado correctamente con Workbox precacheando todos los recursos estáticos.
- Tamaño total comprimido: **~23 KB gzipped**.

---

## 💻 Instrucciones para Ejecutar la Aplicación

Para iniciar el servidor de desarrollo local:
```bash
npm run dev
```
Abre en el navegador la dirección indicada (por ejemplo `http://localhost:5173`).

Para probar la versión PWA compilada de producción:
```bash
npm run build
npm run preview
```
