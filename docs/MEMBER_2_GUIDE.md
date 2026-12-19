# Member 2 Build Guide — UI, SVG, Voice & PWA (GPU #2)

**Branch:** `feat/ui-audio-pwa`  
**Owned Paths:** `src/components/**`, `src/audio/**`, `src/App.tsx`, `src/index.css`, `vite.config.ts`, `index.html`  
**AI Trigger Prompt:** *"Read GEMINI.md and docs/MEMBER_2_GUIDE.md, then build and verify all my deliverables."*

---

## 1. Branch Setup & Push Commands
```bash
git checkout feat/ui-audio-pwa
# Work only inside src/components/, src/audio/, src/App.tsx, src/index.css, vite.config.ts, index.html
git add src/components src/audio src/App.tsx src/index.css vite.config.ts index.html
git commit -m "feat(ui-audio-pwa): build OLED high-contrast rescue UI, interactive 1000x500 X-Ray SVG, offline voice, and PWA config"
git push -u origin feat/ui-audio-pwa
```

---

## 2. Local Stub Strategy (Independent Development)
Because Member 1 and Member 3 are working in parallel on their branches, create a temporary stub file `src/components/_devStub.ts` containing:
- `STUB_VEHICLES` (2 sample vehicles: 1 EV, 1 CNG)
- `STUB_PLATE_MAP`
- `stubSolveExtricationPlan(vehicle, input)`
- `stubMatchVehicleFromInput(rawText, vehicles, plateMap)`

In `src/App.tsx`, isolate the stub imports inside a clearly marked block:
```typescript
// === MERGE SWAP ZONE ===
import { STUB_VEHICLES as VEHICLES, STUB_PLATE_MAP as DEMO_PLATE_MAP, stubSolveExtricationPlan as solveExtricationPlan, stubMatchVehicleFromInput as matchVehicleFromInput } from './components/_devStub';
// =======================
```
After `feat/data-qa` and `feat/engine-vision` merge into `main`, you will delete `src/components/_devStub.ts` and swap those 3 imports in `src/App.tsx` in 2 minutes.

---

## 3. Deliverables & Exact Specifications

### A. `src/audio/voiceCommander.ts`
Export exact types and functions:
- `export type SupportedLang = 'en' | 'hi' | 'ml';`
- `export function speakEmergencyPrompt(text: string, lang: SupportedLang): void;`
  - Uses offline `window.speechSynthesis`.
  - Always calls `window.speechSynthesis.cancel()` before speaking to prevent audio overlap.
  - Maps `'en'` → `'en-IN'`, `'hi'` → `'hi-IN'`, `'ml'` → `'ml-IN'`.
  - Sets clear rate (`0.95`–`1.0`) and pitch (`1.0`). Fails gracefully if `speechSynthesis` is unavailable.
- `export function stopSpeaking(): void;`

### B. Professional Minimal White Mode UI (`#F8FAFC` / `#FFFFFF` surface, `#0F172A` ink)
- **Visual Aesthetic:** Clean, minimal, classy light-mode cockpit (`#F8FAFC` canvas, `#FFFFFF` elevated cards with crisp `1px` `#E2E8F0` borders, `#0F172A` high-contrast text) — built for daylight/highway floodlight legibility.
- **Glove-Ready Touch Targets:** All interactive buttons MUST be `>= 56px` height (`min-h-[56px]`).
- **Offline Status Badge:** Live header badge showing `OFFLINE CACHE READY` / `100% OFFLINE ACTIVE` (tracking `navigator.onLine` + service worker readiness).
- **Language Selector:** 1-tap toggle for `EN` / `HI` / `ML` in header.

### C. Required Components (`src/components/`)
1. **`VehiclePicker.tsx` (Screen 1 — <5 Second Selection):**
   - 2-tap Fuel filter + large Vehicle Model cards (`>= 56px` touch targets).
   - Prominent **Scan QR / Plate** button.
   - **Local CNG Kit** toggle switch (`localCngRetrofitToggle`).
   - **Unlisted Wreck / Unknown** fallback card.
2. **`QrScannerModal.tsx`:**
   - Camera viewport `<div id="smart-xray-qr-reader" />`.
   - Instant offline **Demo Plate Chips**: `KL-07-EV-2026`, `MH-12-CNG-4410`, `TN-09-ICNG-88` (plus manual text input) so judges can test without a physical camera.
3. **`XRayCanvas.tsx`:**
   - `viewBox="0 0 1000 500"` Top-down Indian RHD vehicle facing **LEFT**.
   - Interactive clickable **Damage Zones** (`front`, `rear`, `left`, `right`, `roof`) that toggle `damagedZones`.
   - Interactive clickable **Seat Icons** (`driver_rhd`, `front_pass`, `rear_left`, `rear_right`) to set `trappedSeat`.
   - **Color Mode Toggle:**
     - `TRAFFIC LIGHT` mode (default): Flashing Yellow Shutoff point, Glowing Red No-Cut hazard zones, Pulsing Green Dashed `1 → 2 → 3` numbered Cut Lines.
     - `ISO 17840 FULL` mode: 1-tap switch rendering exact `isoColor` hex values from `HazardPolygon`.
   - **Orientation Badge** (`upright`, `side_left`, `side_right`, `inverted`) + **Backup-Shutoff Alert Banner** when `shutoffBlockedWarning` is non-null + **Boron Tool Warning** when `boronToolWarning` is non-null.
4. **`FireBlastOverlay.tsx`:**
   - Renders full-visibility emergency overlay when `fireProtocol.active === true`.
   - **CNG / Retrofit (`DO_NOT_SPRAY_WATER`):** Giant red `DO NOT SPRAY WATER` banner, animated **100m concentric blast ring**, **PRD jet-flame cone**, and **45° upwind approach arrow**.
   - **EV / Hybrid (`USE_LARGE_WATER`):** Giant blue/cyan `CONTINUOUS LARGE VOLUME WATER` banner + **30m upwind smoke zone**.
5. **`PeelPeekBanner.tsx`:**
   - Permanent high-contrast amber doctrine strip displaying `safetyLocks` (`PEEL & PEEK BEFORE EVERY CUT`, capacitor wait, etc.).
6. **`GloveActionBar.tsx`:**
   - 4 giant bottom thumb buttons (`>= 56px`):
     1. `CAR FLIPPED` (cycles `orientation`: `upright` → `side_left` → `side_right` → `inverted`)
     2. `LOCAL CNG KIT` (toggles `localCngRetrofitToggle`)
     3. `FIRE / HISS / SMOKE` (toggles `fireOrLeakActive`)
     4. `REPEAT VOICE` (speaks `fireProtocol.spokenAlert` if fire active, else `plan.spokenScript`)

### D. `vite.config.ts` (PWA Offline Precaching)
Configure `VitePWA` from `vite-plugin-pwa`:
- `registerType: 'autoUpdate'`
- `workbox: { globPatterns: ['**/*.{js,css,html,ico,png,svg,json}'] }`
- Complete `manifest` (`name: 'Smart X-Ray'`, `short_name: 'SmartXRay'`, `theme_color: '#FFFFFF'`, `background_color: '#F8FAFC'`, `display: 'standalone'`).

---

## 4. Verification & Post-Merge Swap
Before pushing `feat/ui-audio-pwa`:
```bash
npx tsc --noEmit && npm run build
```
After `feat/data-qa` and `feat/engine-vision` merge into `main`:
1. Delete `src/components/_devStub.ts`.
2. In `src/App.tsx`, replace the `// === MERGE SWAP ZONE ===` block with:
   - `import { VEHICLES, DEMO_PLATE_MAP } from './data/vehicles';`
   - `import { solveExtricationPlan } from './engine/solver';`
   - `import { matchVehicleFromInput, startQrScanner } from './vision/qrPlateScanner';`
3. Run `npx tsc --noEmit && npm run build`.
