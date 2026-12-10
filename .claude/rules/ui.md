---
paths:
  - "src/components/**"
  - "src/app.tsx"
---
- Used outdoors, one-handed, on a phone: numeric inputs are at least 44px tall (`h-11`) and select their content on focus, high-contrast dark slate with emerald/amber accents.
- Preact, not React: import hooks from `preact/hooks` and use `class=` in JSX.
- `src/app.tsx` owns the single `SesionCaza` state and persists it; components get data and `onActualizar*` callbacks through props and never touch storage.
