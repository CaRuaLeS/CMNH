---
paths:
  - "src/components/**"
  - "src/app.tsx"
---
- Used outdoors, one-handed, on a phone: numeric inputs are at least 44px tall (`h-11`) and select their content on focus, light theme: white cards (`.tarjeta`) on slate-100, slate-900 text, green-700 for primary actions, amber for tapete/conejos, sky for perros. Shared classes live in `src/index.css`.
- Navigation is the bottom bar (`BarraInferior`); the main action is a floating button above it. Header, bottom bar, sheets and floating buttons must respect `env(safe-area-inset-*)` (iPhone notch and home bar).
- Payment status (`pagado`, `metodoPago`) stays in stored data for old sessions but is not shown: payments are tracked outside the app. Each hunter's account is shared as a text ticket (`src/services/ticket.ts`).
- Preact, not React: import hooks from `preact/hooks` and use `class=` in JSX.
- `src/app.tsx` owns the single `SesionCaza` state and persists it; components get data and `onActualizar*` callbacks through props and never touch storage.
