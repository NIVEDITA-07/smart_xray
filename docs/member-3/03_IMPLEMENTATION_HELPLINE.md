# Member 3 — Implementation Helpline & A–Z Coordinate Blueprint

## 1. Exact `1000 × 500` RHD Coordinate Reference
Top-down Indian Right-Hand-Drive (RHD) car facing **LEFT**:
- **Front Bonnet (`front`):** `x: 60..280`, `y: 100..400`
- **Cabin (`roof`):** `x: 280..720`, `y: 80..420`
  - **Left A-Pillar (`left`):** `x: 280..320, y: 80..120`
  - **Left B-Pillar (`left`):** `x: 490..510, y: 80..120`
  - **Left C-Pillar (`left`):** `x: 670..710, y: 80..120`
  - **Right A-Pillar (`right`):** `x: 280..320, y: 380..420`
  - **Right B-Pillar (`right`):** `x: 490..510, y: 380..420`
  - **Right C-Pillar (`right`):** `x: 670..710, y: 380..420`
- **Rear Boot (`rear`):** `x: 720..940`, `y: 100..400`

### Safe Placement Tip (Avoid Accidental Overlap with `airbag_inflator`!)
If you place curtain `airbag_inflator` polygons along the roof rail (`y: 115..135` on left, `y: 365..385` on right, `x: 340..660`), place your outer pillar `CutLine`s at `y: 72..98` (left) and `y: 402..428` (right) — that gives **>= 17px clearance** from the inflators!

---

## 2. Exact ISO 17840-1 Hex Colors (Copy-Paste)
- `hv_battery` / `hv_cable`: `"#FFA500"`
- `lv_battery`: `"#FFFF00"`
- `cng_tank` / `cng_line`: `"#00B050"`
- `petrol_tank`: `"#8B0000"`
- `airbag_inflator`: `"#FF0000"`
- `pretensioner`: `"#982B8F"`
- `boron_steel`: `"#008080"`

---

## 3. Vehicle-by-Vehicle Checklist
1. `tata_nexon_ev.json` (`id: "tata_nexon_ev"`, `fuelType: "EV"`, `prdVentDirection: "none"`)
2. `maruti_wagonr_scng.json` (`id: "maruti_wagonr_scng"`, `fuelType: "CNG_FACTORY"`, `prdVentDirection: "rear_up"`)
3. `tata_punch_icng.json` (`id: "tata_punch_icng"`, `fuelType: "CNG_TWIN"`, `prdVentDirection: "underbody_rear"`)
4. `mg_zs_iso.json` (`id: "mg_zs_iso"`, `fuelType: "EV"`, `prdVentDirection: "none"`)
5. `mahindra_xuv700_suv.json` (`id: "mahindra_xuv700_suv"`, `fuelType: "PETROL_BORON"`, `prdVentDirection: "none"`) — 6-Airbag Boron-Steel Highway SUV proving Smart X-Ray is useful even on modern non-EV/CNG SUVs.
6. `retrofit_cng_fallback.json` (`id: "retrofit_cng_fallback"`, `fuelType: "RETROFIT_FALLBACK"`, `prdVentDirection: "rear_up"`)

Every `ExtricationManeuver` MUST include `spokenSummary: { en: "...", hi: "...", ml: "..." }` (`< 25 words` each).

---

## 4. `public/qr-test/rescue-qr-sheet.html`
- Make it a clean printable A4 grid with 6 cards (Vehicle Name, Fuel Type, Demo Plate, and a scannable QR code).
- **Offline QR Tip:** Do NOT rely on external CDN APIs that fail in Airplane Mode; embed a tiny self-contained SVG QR generator or inline `<svg>` QR codes for the 6 `qrCodes` / plate strings (`KL-07-EV-2026`, `MH-12-CNG-4410`, `TN-09-ICNG-88`, `KA-01-MG-4032`, `DL-04-XUV-700`, `UP-16-RETRO-99`).

---

## 5. Verification Command
```bash
npx tsc --noEmit
```
Must exit with code `0` before pushing `feat/data-qa`.
