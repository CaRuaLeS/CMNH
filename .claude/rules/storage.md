---
paths:
  - "src/services/storage.ts"
  - "src/types/**"
---
- Phones in the field already hold data under the `cazamanager_*_v1` keys, so stored shapes must stay loadable.
- `cargarAjustes` merges saved settings over `AJUSTES_POR_DEFECTO`, but `cargarSesionActiva` only back-fills a few top-level fields. A new field on `SesionCaza`, on each `Cazador`, or on the `ajustes` copied into a saved session needs its own default there. A breaking change needs a new key version and a migration from the old key.
- `reiniciarJornada` must keep the hunter catalogue and season prices.
- `src/tests/storage.test.ts` installs its own `localStorage` shim on `globalThis`; reuse it rather than adding jsdom.
