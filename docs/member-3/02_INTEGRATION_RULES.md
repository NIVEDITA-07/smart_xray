# Member 3 — Integration Rules & Data Contract

You are **Step 1** in the merge order (`feat/data-qa` → `main`). Both Member 1's benchmark suite and Member 2's UI depend on your exact exports.

---

## 1. Frozen Export Contract (`src/data/vehicles/index.ts`)
Your `index.ts` MUST export these exact names and types:
```typescript
import type { VehicleProfile } from '../../types/schema';

export const VEHICLES: VehicleProfile[];
export const DEMO_PLATE_MAP: Record<string, string>;
```

### Required `DEMO_PLATE_MAP` Keys (Used by Member 2's `QrScannerModal` Demo Chips):
```typescript
export const DEMO_PLATE_MAP: Record<string, string> = {
  'KL-07-EV-2026': 'tata_nexon_ev',
  'MH-12-CNG-4410': 'maruti_wagonr_scng',
  'TN-09-ICNG-88': 'tata_punch_icng',
  'KA-01-MG-4032': 'mg_zs_iso',
  'DL-04-XUV-700': 'mahindra_xuv700_suv',
  'UP-16-RETRO-99': 'retrofit_cng_fallback',
};
```
Every value in `DEMO_PLATE_MAP` MUST match the exact `id` field inside its corresponding `.json` file!

---

## 2. Geometry Safety Contract with Member 1
Member 1's `solver.ts` and `benchmarks/verify_matrix.test.ts` run `segmentIntersectsPolygon` with an **8px safety buffer** against all lethal hazards (`hv_battery`, `hv_cable`, `cng_tank`, `cng_line`, `petrol_tank`, `airbag_inflator`, `pretensioner`).
- **Rule:** Every `CutLine` (`start` → `end`) inside a safe `ExtricationManeuver` MUST stay at least **12px away** from all lethal `HazardPolygon`s in that vehicle!
- **Rule:** Every vehicle MUST have at least **2 ShutoffPoints** on **different `accessZone`s** (e.g., Priority 1 on `front` and Priority 2 on `rear` or `right`) so backup shutoff promotion works when one zone is crushed.
- **Rule:** Every vehicle MUST have **3+ ExtricationManeuvers** covering `left`, `right`, and `roof` access so crash-aware rerouting always finds a safe path when one side is damaged or ground-pinned.
