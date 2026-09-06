# Hunting Day Account Manager (CazaManager)

## Problem Statement
How might we provide commercial hunting estate managers with an offline-first, single-operator field console to record round-by-round partridge tallies, track non-billable dog catches, dynamically reconcile game bags, and instantly calculate itemized hunter bills and company master accounts before post-hunt lunch?

---

## Recommended Direction

A high-performance, offline-first Single Page Web Application (PWA) designed for tablet and mobile use in rural field conditions, featuring three primary integrated modules:

### 1. The Field Matrix (Round-by-Round Tally)
- **Hunters Roster:** Add hunters dynamically by name. Auto-persists names into a local database/storage to provide quick autocomplete for future sessions.
- **Rounds (Hands/Manos):** Default 4 rounds, expandable dynamically with an `+ Add Round` button.
- **Partridge Entry:** Clean numeric inputs per cell for partridges shot by each hunter in each round.
- **Hunters Round Subtotal:** At the bottom of the hunters section, a dedicated row displaying the total partridges bagged by all hunters for each round.
- **Dogs (Perros) Row:** Placed immediately below the hunters subtotal row. Tracks birds caught/retrieved by dogs per round. These pieces count toward physical inventory but are **strictly non-billable** (no hunter pays for dog catches).
- **Rabbits:** Tracked as a single overall total per hunter (no per-round breakdown needed).

### 2. Real-Time Dynamic Game Balance
- Direct entry for the **Total Physical Bag** counted at the game display (*tapete / percha*).
- Real-time dynamic calculation with zero modal or extra buttons:
  - $\text{Total Counted} = \text{Sum(Hunters)} + \text{Sum(Dogs)}$
  - $\text{Surplus Game} = \max(0, \text{Physical Bag} - \text{Total Counted})$
  - If surplus exists, it is automatically divided equally among all hunters:
    $$\text{Surplus per Hunter} = \frac{\text{Surplus Game}}{N_{\text{hunters}}}$$
  - Full transparency: Dog pieces are clearly reported as non-billable catches.

### 3. Processing Services & Extras
- **Larder Services per Hunter:**
  - Plucking only (*desplumado*): Quantity $\times$ unit price.
  - Plucking + Vacuum Sealing (*desplumado + vacío*): Quantity $\times$ unit price.
- **Global Service Totals:** Dashboard summary showing the estate-wide quantity and revenue for plucking and vacuum packaging.
- **Shared Pools (Loaders & Tips):**
  - **Loaders / Secretarios Pool:** Enter total number of loaders and daily rate per loader. Total cost is automatically split equally:
    $$\text{Loader Fee per Hunter} = \frac{N_{\text{loaders}} \times \text{Rate}_{\text{loader}}}{N_{\text{hunters}}}$$
  - **Tips Pool (*Bote de Propinas*):** Enter total collective tip. Each hunter's bill dynamically displays their equal contribution:
    $$\text{Tip Share per Hunter} = \frac{\text{Total Tip}}{N_{\text{hunters}}}$$

### 4. Dual Financial Settlements
- **Individual Hunter Bill:**
  - Claimed Partridges ($Q \times \text{Price}$)
  - Surplus Partridges Share ($Q \times \text{Price}$)
  - Rabbits ($Q \times \text{Price}$)
  - Shared Loader Fee (itemized clearly)
  - Shared Tip Contribution (itemized clearly)
  - Plucking & Vacuum Sealing charges
  - Clarification note: Dog catches accounted for and excluded from billing
  - Total Payable + Payment Status (Cash, Card, Transfer, Pending)
- **Company Master Closing (Estate P&L):**
  - High-level financial summary (no individual hunter clutter):
    - Total Partridges Revenue
    - Total Rabbits Revenue
    - Total Plucking & Vacuum Revenue
    - Total Staff / Loaders Expense
    - Total Tips Collected
    - Net Estate Revenue
- **Settings & Persistence:**
  - Season price configuration (Partridge rate, Rabbit rate, Loader daily rate, Plucking fee, Vacuum fee).
  - 1-tap CSV / Excel session export.
  - 100% offline capability (all data stored locally in browser IndexedDB/LocalStorage).

---

## Key Assumptions to Validate
- [ ] Direct manual numeric entry with auto-tabbing allows an operator to log 8–10 hunters across a round in under 60 seconds.
- [ ] Equal distribution of surplus birds, loader costs, and tip contributions matches the estate's standard client expectations.
- [ ] Local storage persistence completely prevents data loss even if the mobile browser refreshes in the field.

---

## MVP Scope

| Module | What's In | What's Out (Future) |
| :--- | :--- | :--- |
| **Matrix** | Hunter names, dynamic add/remove, autocomplete from past sessions, default 4 rounds + add round, manual partridge count, hunter subtotal row, dog row below subtotal. | Voice dictation, per-round rabbit breakdown, hunter self-login. |
| **Balance** | Real-time dynamic physical tally reconciliation, surplus calculation divided per hunter, non-billable dog accounting. | Photographic bird recognition / AI counting. |
| **Larder** | Plucking counts, Plucking + Vacuum counts per hunter, global service count & revenue display. | Detailed freezer box numbering / meat tagging. |
| **Cost Sharing** | Loaders pool split per hunter, Tip pool split per hunter. | Complex tier-based secretary rates per hunter. |
| **Billing** | Itemized hunter bill modal, company master executive receipt, cash/card payment tracking. | Thermal printer hardware integration (Excel export provided). |
| **Data & Storage** | Local-first storage (IndexedDB), persistent hunter roster, season price settings, CSV/Excel export. | Multi-estate cloud sync / server infrastructure. |

---

## Not Doing (and Why)
- **Per-Round Rabbit Tracking:** Rabbits are taken opportunistically during drives and are only entered once at the end as a hunter total to keep round logging fast.
- **Hunter Individual App Login:** Hunters are guests on the shoot; forcing them to download an app or log in creates friction. A single operator console is vastly more reliable.
- **Complex Multi-Tier Secretary Billing:** Loaders are booked as an estate crew and divided equally among all hunters as requested.
- **Mandatory Cloud / Backend Server:** Driven shooting occurs in rural valleys with unreliable cell towers. Local-first client architecture guarantees 100% uptime.

---

## Data Structure Schema (Draft)

```typescript
interface SeasonSettings {
  partridgePrice: number;
  rabbitPrice: number;
  loaderDailyRate: number;
  pluckingPrice: number;
  vacuumPrice: number;
}

interface Hunter {
  id: string;
  name: string;
  partridgesPerRound: number[]; // e.g. [3, 5, 2, 4]
  rabbits: number;
  pluckedCount: number;
  vacuumCount: number;
  isPaid: boolean;
  paymentMethod?: 'cash' | 'card' | 'transfer';
}

interface HuntingSession {
  id: string;
  date: string;
  roundsCount: number; // default 4
  hunters: Hunter[];
  dogPartridgesPerRound: number[]; // non-billable
  physicalBagCount: number;
  loadersCount: number;
  totalTipPool: number;
  settings: SeasonSettings;
}
```
