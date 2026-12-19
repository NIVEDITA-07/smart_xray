# Member 3 Build Guide — Vehicle Data, QR Deck & QA (Core i3)

**Branch:** `feat/data-qa`  
**Owned Paths:** `src/data/**`, `public/qr-test/**`  
**AI Trigger Prompt:** *"Read GEMINI.md and docs/MEMBER_3_GUIDE.md, then author all 6 Indian vehicle JSON profiles, DEMO_PLATE_MAP, and public/qr-test/rescue-qr-sheet.html."*

---

## 1. Branch Setup & Push Commands
```bash
git checkout feat/data-qa
# Work only inside src/data/ and public/qr-test/
git add src/data public/qr-test
git commit -m "feat(data-qa): add 6 Indian vehicle ISO 17840 JSON profiles, DEMO_PLATE_MAP, and printable rescue QR sheet"
git push -u origin feat/data-qa
```

> **Note for Core i3:** You are authoring lightweight JSON, TypeScript exports, and a static HTML sheet. Run `npx tsc --noEmit` to validate types — no heavy Vite dev server is required.

---

## 2. Coordinate System & Safety Geometry Rules (CRITICAL)
- **SVG ViewBox:** `0 0 1000 500`, Top-down Indian Right-Hand-Drive (RHD) vehicle facing **LEFT**.
  - Front bonnet: `x: 60..280`
  - Cabin: `x: 280..720`
  - Rear boot: `x: 720..940`
  - Left side (Passenger side in RHD India): `y: 70..220`
  - Right side (Driver side in RHD India): `y: 280..430`
- **ISO 17840-1 Hex Colors:**
  - `hv_battery` / `hv_cable`: `#FFA500`
  - `lv_battery`: `#FFFF00`
  - `cng_tank` / `cng_line`: `#00B050`
  - `petrol_tank`: `#8B0000`
  - `airbag_inflator`: `#FF0000`
  - `pretensioner`: `#982B8F`
  - `boron_steel`: `#008080`
- **ZERO-OVERLAP RULE:** Every `CutLine` referenced in a safe `ExtricationManeuver` MUST sit cleanly outside all lethal hazard polygons (with `>= 10px` clearance) so Member 1's `geometry.ts` approves the maneuver!

---

## 3. Deliverables & Exact Specifications

### A. 6 Vehicle JSON Profiles (`src/data/vehicles/*.json`)
Each JSON must strictly conform to `VehicleProfile` in `src/types/schema.ts` and include realistic `hazards`, `shutoffs` (at least Priority 1 & Priority 2 on different `accessZone`s), `cutLines`, and 3+ `maneuvers` (covering `left`, `right`, and `roof` access so crash-aware rerouting always has safe alternatives):

1. **`tata_nexon_ev.json`** (`fuelType: "EV"`):
   - Underfloor HV battery pack (`hv_battery`, `#FFA500`), orange forward HV cable (`hv_cable`), front LV 12V cut loop (`priority: 1`, `accessZone: "front"`) + rear/cabin backup HV disconnect (`priority: 2`, `accessZone: "rear"` or `"right"`), boron B-pillars, curtain airbag inflators (`airbag_inflator`, `#FF0000`), `prdVentDirection: "none"`.
2. **`maruti_wagonr_scng.json`** (`fuelType: "CNG_FACTORY"`):
   - Rear boot CNG cylinder (`cng_tank`, `#00B050`), left-side manual shutoff valve clockwise close (`priority: 1`, `accessZone: "left"`), backup rear/underbody shutoff (`priority: 2`), underbody CNG high-pressure line (`cng_line`), petrol tank (`petrol_tank`, `#8B0000`), `prdVentDirection: "rear_up"`.
3. **`tata_punch_icng.json`** (`fuelType: "CNG_TWIN"`):
   - Two hidden parallel twin-cylinders under boot tray (`cng_tank`, `#00B050`), rear twin shutoff valves (`priority: 1`), underbody CNG line, front 12V backup disconnect (`priority: 2`, `accessZone: "front"`), `prdVentDirection: "underbody_rear"`.
4. **`mg_zs_iso.json`** (`fuelType: "EV"`):
   - Official ISO 17840 reference layout: 403.2V underfloor pack (`hv_battery`), front 12V negative disconnect (`priority: 1`, `accessZone: "front"`), right rear seat Manual Service Disconnect (MSD) (`priority: 2`, `accessZone: "right"`), boron A/B pillars, `prdVentDirection: "none"`.
5. **`mahindra_xuv700_suv.json`** (`fuelType: "PETROL_BORON"`):
   - 6-Airbag Boron-Steel SUV: curtain inflators along left & right roof rails (`airbag_inflator`), boron A/B pillars (`boron_steel`), dual-stage fuel/48V cutoff (`priority: 1` front, `priority: 2` rear/right), petrol tank (`petrol_tank`), `prdVentDirection: "none"`.
6. **`retrofit_cng_fallback.json`** (`fuelType: "RETROFIT_FALLBACK"`):
   - Aftermarket Local CNG Kit / Unlisted Wreck: wide conservative red/hazard zones across boot, underbody, and firewall; roof-only / high-pillar safe cuts + Peel & Peek; `prdVentDirection: "rear_up"`.

### B. `src/data/vehicles/index.ts`
Export exact contract:
```typescript
import type { VehicleProfile } from '../../types/schema';
import tataNexonEv from './tata_nexon_ev.json';
import marutiWagonrScng from './maruti_wagonr_scng.json';
import tataPunchIcng from './tata_punch_icng.json';
import mgZsIso from './mg_zs_iso.json';
import mahindraXuv700Suv from './mahindra_xuv700_suv.json';
import retrofitCngFallback from './retrofit_cng_fallback.json';

export const VEHICLES: VehicleProfile[] = [
  tataNexonEv as VehicleProfile,
  marutiWagonrScng as VehicleProfile,
  tataPunchIcng as VehicleProfile,
  mgZsIso as VehicleProfile,
  mahindraXuv700Suv as VehicleProfile,
  retrofitCngFallback as VehicleProfile,
];

export const DEMO_PLATE_MAP: Record<string, string> = {
  'KL-07-EV-2026': 'tata_nexon_ev',
  'MH-12-CNG-4410': 'maruti_wagonr_scng',
  'TN-09-ICNG-88': 'tata_punch_icng',
  'KA-01-MG-4032': 'mg_zs_iso',
  'DL-04-XUV-700': 'mahindra_xuv700_suv',
  'UP-16-RETRO-99': 'retrofit_cng_fallback',
};
```

### C. `public/qr-test/rescue-qr-sheet.html`
Create a clean, printable HTML page containing scannable QR code stickers (using inline SVG or lightweight JS QR generator, zero external network required or clean print layout) for each of the 6 vehicles (`qrCodes` / `DEMO_PLATE_MAP` values) so the team can print or display them on a second phone during live demo.

---

## 4. Verification Command
```bash
npx tsc --noEmit
```
Must exit with code 0 before pushing `feat/data-qa`.
