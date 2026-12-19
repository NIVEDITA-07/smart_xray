# Smart X-Ray — Complete A–Z Project Guideline

**Project:** Smart X-Ray (IIT Madras CoERS Road Safety Innovation Challenge 2027 — Theme 3: Emergency Care)  
**Target Users:** Indian Fire & Rescue (101) & NHAI Highway Patrol (1033)  
**Core Promise:** `< 5 seconds` from arrival to actionable extrication & fire safety plan in **100% Airplane Mode** (zero cloud, zero reading).

---

## A — Architecture Overview (4 Decoupled Layers)
Smart X-Ray is engineered as four completely independent layers connected by a single frozen TypeScript contract (`src/types/schema.ts`):

1. **Data Layer (`src/data/vehicles/`, Member 3):** 6 Indian RHD vehicle JSON profiles (EV, Factory CNG, Twin iCNG, ISO EV, 6-Airbag Hybrid SUV, Retrofit Fallback) + `DEMO_PLATE_MAP` + printable QR test sheet (`public/qr-test/rescue-qr-sheet.html`).
2. **Engine & Vision Layer (`src/engine/`, `src/vision/`, `benchmarks/`, Member 1):**
   - `geometry.ts`: 2D ray-casting + segment-edge intersection + 8px safety buffer.
   - `fireProtocol.ts`: Opposite-Water Rule (`DO_NOT_SPRAY_WATER` 100m CNG vs `USE_LARGE_WATER` 30m EV).
   - `solver.ts`: Crash-aware extrication planner (backup shutoff promotion, hazard-free cut selection, boron tool check, conservative retrofit injection, `<25 word` multilingual walkie-talkie scripts).
   - `qrPlateScanner.ts`: `html5-qrcode` camera wrapper + offline plate/QR/name matcher.
   - `benchmarks/verify_matrix.test.ts`: 160+ scenario automated safety audit.
3. **UI, SVG, Voice & PWA Layer (`src/components/`, `src/audio/`, `src/App.tsx`, `vite.config.ts`, Member 2):**
   - Professional Minimal White Mode UI (`#F8FAFC` / `#FFFFFF`), `>= 56px` glove-ready touch targets.
   - Interactive `1000x500` RHD top-down SVG (`XRayCanvas.tsx`) with Traffic Light mode & ISO 17840 Full mode.
   - `FireBlastOverlay.tsx`, `PeelPeekBanner.tsx`, `GloveActionBar.tsx`, `VehiclePicker.tsx`, `QrScannerModal.tsx`.
   - Offline `window.speechSynthesis` (`en-IN`, `hi-IN`, `ml-IN`).
   - `vite-plugin-pwa` precaching for 100% Airplane Mode.
4. **Documentation, Pitch & Demo Layer (`README.md`, `docs/DEMO_SCRIPT.md`, Member 4):**
   - Judge-winning README with Prior-Art comparison, Benchmark table, Honest Failure Modes, Bharat NCAP 2.0 (Oct 2027) alignment, and 2:00-minute live demo script.

---

## B — Frozen Coordinate System & Visual Standard
Every team member working with coordinates, SVG, JSONs, or geometry MUST use the exact same spatial frame:
- **SVG ViewBox:** `viewBox="0 0 1000 500"`
- **Orientation:** Top-down **Indian Right-Hand-Drive (RHD)** vehicle facing **LEFT**:
  - **Front Bonnet (`front`):** `x: 60..280`
  - **Cabin (`roof`):** `x: 280..720`
  - **Rear Boot (`rear`):** `x: 720..940`
  - **Left Side (`left` — Passenger side in RHD India):** `y: 70..220`
  - **Right Side (`right` — Driver side in RHD India):** `y: 280..430`
- **Seats (`SeatId`):**
  - `driver_rhd`: Front Right (`x ~ 360..440, y ~ 310..390`)
  - `front_pass`: Front Left (`x ~ 360..440, y ~ 110..190`)
  - `rear_left`: Rear Left (`x ~ 540..620, y ~ 110..190`)
  - `rear_right`: Rear Right (`x ~ 540..620, y ~ 310..390`)

---

## C — ISO 17840-1 Color Standard
| Hazard Type (`HazardType`) | Exact Hex | Meaning |
| :--- | :--- | :--- |
| `hv_battery` | `#FFA500` | High-Voltage EV Battery Pack |
| `hv_cable` | `#FFA500` | High-Voltage Orange Bus Cable |
| `lv_battery` | `#FFFF00` | 12V Low-Voltage Battery / Cut Loop |
| `cng_tank` | `#00B050` | Compressed Natural Gas Cylinder |
| `cng_line` | `#00B050` | High-Pressure CNG Fuel Line |
| `petrol_tank` | `#8B0000` | Petrol / Diesel Fuel Tank |
| `airbag_inflator` | `#FF0000` | Curtain / Side Airbag Gas Generator |
| `pretensioner` | `#982B8F` | Seatbelt Pyrotechnic Pretensioner |
| `boron_steel` | `#008080` | Ultra-High-Strength Boron Steel Reinforcement |

---

## D — Core Life-Safety Doctrines (Never Violate)
1. **Opposite-Water Rule:**
   - **CNG / Retrofit Fire:** `DO_NOT_SPRAY_WATER`, **100m evacuation**, PRD 104°C cooling blast warning, 15–30 ft jet flame, 45° upwind approach.
   - **EV / Hybrid Thermal Runaway:** `USE_LARGE_WATER`, **30m upwind smoke/HF zone**, continuous large-volume water flood, do NOT breach pack.
2. **Peel & Peek Before Every Cut:** Always present `"PEEL & PEEK BEFORE EVERY CUT"` in `safetyLocks` and in the UI.
3. **Zero-Overlap Safety Guarantee:** Every `CutLine` in a selected `ExtricationManeuver` MUST have `>= 8px` clearance from every lethal hazard polygon (`hv_battery`, `hv_cable`, `cng_tank`, `cng_line`, `petrol_tank`, `airbag_inflator`, `pretensioner`).
4. **Crash-Aware Rerouting:** If `damagedZones` or `orientation` blocks Priority 1 shutoff or a primary maneuver, automatically promote Priority 2/3 shutoff and select the safest unblocked maneuver.
5. **Conservative Fallback:** Unknown wrecks or `localCngRetrofitToggle === true` MUST inject conservative hazard zones rather than guessing safe cuts.

---

## E — Member Folder Map
Each member has a dedicated, self-contained folder inside `docs/`:
- **Member 1 (`feat/engine-vision`):** `docs/member-1/`
- **Member 2 (`feat/ui-audio-pwa`):** `docs/member-2/`
- **Member 3 (`feat/data-qa`):** `docs/member-3/`
- **Member 4 (`feat/docs-video`):** `docs/member-4/`

Inside each folder you will find:
1. `01_BASIC_GUIDELINES.md` — Branch rules, owned files, frozen files, git hygiene.
2. `02_INTEGRATION_RULES.md` — Exact TypeScript contracts, stubbing, merge order, conflict prevention.
3. `03_IMPLEMENTATION_HELPLINE.md` — Deep A–Z implementation specs, edge cases, troubleshooting helpline.
4. `04_AI_PROMPT_INSTRUCTIONS.md` — Exact copy-paste prompts for your AI coding agent.
