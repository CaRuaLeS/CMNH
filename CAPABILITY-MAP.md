# Capability Map: CazaManager (Gestión de Jornadas de Ojeo)

| Module id | Responsibility | Depends on |
|---|---|---|
| `core-engine` | Modelos de datos TypeScript, persistencia local (`localStorage`), motor de cálculos puros (subtotales de manos, exclusión de perros, conciliación dinámica del tapete, reparto equitativo de excedente, reparto de secretarios y propinas, y redondeo a 0,50 €). | — |
| `matrix-tracker` | Interfaz de la pizarra de manos (matriz de cazadores x manos, fila subtotal de cazadores, fila de perros no facturable, botón añadir mano, autocompletado de nombres y entrada del conteo de tapete). | `core-engine` |
| `services-pools` | Interfaz de despiece y fondos compartidos (conejos por cazador, unidades de desplumado y vacío por cazador, entrada del conteo de secretarios y bote de propinas). | `core-engine` |
| `settlement-export` | Interfaz de liquidación dual (recibo individual por cazador con desglose y pago por defecto en efectivo, cierre general de empresa P&L y generador de exportación a CSV/Excel). | `core-engine`, `matrix-tracker`, `services-pools` |

**Build order:** `core-engine` → `matrix-tracker` → `services-pools` → `settlement-export`
