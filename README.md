# Smart X-Ray — Offline-First Crash-Aware Extrication & Post-Crash Hazard Cockpit

**IIT Madras CoERS Road Safety Innovation Challenge 2027**  
**Theme 3:** Emergency Care that Saves Crash Victims *(First-Responder Tools + Vehicle Crashworthiness)*  
**Platforms:** Offline-First PWA (Web) + Signed Native Android APK (`4.64 MB`, Android 8.0+ / API 26+)

---

## 1. The Problem — Why Indian Highway Extrications Lose Golden-Hour Minutes

When a crash victim is pinned inside a mangled vehicle on an Indian highway at 2 AM with zero mobile network, **State Fire & Rescue (101)** and **NHAI Highway Patrol (1033)** crews face a deadly information vacuum:

- **India's "Opposite-Water Rule" Trap:** The exact same Indian car body (*Tata Punch, Maruti Grand Vitara, Tata Tiago, MG ZS*) is sold in Petrol, Factory/Twin-Cylinder CNG, Hybrid, and EV variants—yet their firefighting doctrines are **exact opposites**:
  - **Burning EV / Hybrid Battery:** ISO 17840 mandates **continuous large volumes of water** to cool thermal runaway and prevent delayed re-ignition (`30 m` upwind HF smoke zone; never breach the HV pack).
  - **Burning CNG Cylinder:** NFPA & CNG first-responder doctrine explicitly warns **DO NOT SPRAY WATER ON THE CYLINDER**. Water cools the thermally activated Pressure Relief Device (PRD, ~104°C), preventing safe venting and trapping 200-bar pressure until the cylinder ruptures violently (shrapnel up to 200 m). Crews must evacuate to **100 meters** and approach only at a **45° upwind angle**.
- **India-Specific Structural Hazards Missing in Foreign Tools:**
  - **75 lakh+ CNG vehicles** on Indian roads (including hidden under-floor twin-cylinder iCNG packs and unverified local workshop aftermarket CNG kits).
  - **Rapid EV & Boron-Steel Growth:** 3.23 lakh electric cars registered Jan–Nov 2026 (+86.6% YoY) alongside 6-airbag ultra-high-strength boron-steel SUVs that stall or shatter basic hydraulic cutters.
- **Static PDFs Fail on Crushed Cars:** Existing foreign apps assume an undamaged car—if the front bonnet is crushed or the car is inverted, the primary 12V/HV shutoff is unreachable and standard cut paths are blocked.

---

## 2. Prior-Art Comparison — Our Moat & Competitive Advantage

| Capability | Euro Rescue (Euro NCAP) | Bliksund CRS | 108 / 112 Dispatch Apps | **Smart X-Ray (Ours)** |
| :--- | :---: | :---: | :---: | :---: |
| **Indian Fleet Coverage (263 Models in 71 KB)** | Europe-focused | Europe / NA | None | **Yes (9 Hero + 254 Catalog)** |
| **Tap-the-Damage Dynamic Recalculation** | Static undamaged PDF | Static diagrams | None | **Yes (2D Geometry + 8 px Buffer)** |
| **Opposite-Water Fire Override (CNG vs EV)** | Static text sheet | Manual lookup | None | **1-Tap Command + Haptics + Diagram** |
| **Aftermarket Local CNG Kit Guardrail** | None | None | None | **1-Tap Tier 3 Conservative Lock** |
| **100% Offline in Airplane Mode** | Partial PDF cache | Paid license | Requires cellular | **Yes (0 KB Net PWA + 4.6 MB APK)** |
| **Hands-Free Indian Languages (EN/HI/ML/TA)** | European languages | European languages | Dispatch only | **Full 4-Language UI + Native TTS** |
| **Hardware Cost** | Free (wrong fleet) | Paid enterprise | N/A | **₹0 (Runs on existing 101/1033 phones)** |

---

## 3. System Architecture (3-Layer Offline Engine + Crash-Aware Solver)

```mermaid
flowchart TD
    A["Responder Input (Under 5 Seconds)"] --> B1["Offline Rescue QR (jsQR + Auto-Flashlight)"]
    A --> B2["2-Tap All-India Picker (263 Models)"]
    A --> B3["MoRTH Auth Plate Scan (OCR + Green EV Detector)"]

    B1 --> C["3-Layer All-India Offline Fleet Engine (71 KB)"]
    B2 --> C
    B3 --> C

    subgraph Fleet["3-Layer Zero-Hallucination Vehicle Engine"]
        C1["Layer 1: 263-Vehicle Compact Index (33.9 KB)"]
        C2["Layer 2: 8 Shared Indian Platform Archetypes (37.2 KB)"]
        C3["Layer 3: 9 Verified Hero Blueprints + Tier 1/2/3 Confidence Badges"]
    end

    C --> Fleet
    Fleet --> D["Tap-the-Damage State (Crushed Zones, Rollover, Seat, Tool Class, Local CNG)"]

    D --> E["Deterministic 2D Constraint Solver (src/engine/solver.ts)"]
    E --> E1["2D Segment-vs-Polygon Check + 8 px Shear Buffer (geometry.ts)"]
    E --> E2["Priority Shutoff Promotion (Crush & Ground-Pinning Aware)"]
    E --> E3["Opposite-Water Fire State Machine (fireProtocol.ts)"]

    E1 --> F["Minimal White-Mode Rescue Cockpit (PWA + Native Android APK)"]
    E2 --> F
    E3 --> F

    F --> G1["Interactive ISO 17840 / Traffic-Light SVG Blueprint"]
    F --> G2["Native Offline 4-Language Voice (EN / HI / ML / TA) + Haptics"]
    F --> G3["Golden-Hour Checklist + 1-Tap HANDOFF TO 108 & Print Card"]
```

---

## 4. What Smart X-Ray Ships Today (100% Working & Verified)

1. **Under-5-Second Offline Lookup + Live Telemetry HUD:**
   - Automatic **`READY IN X.Xs`** timer freezes the moment a cut plan loads, paired with live **`0 KB NET • 263 MODELS (71 KB)`** offline telemetry.
2. **3-Layer All-India Offline Catalog (263 Vehicles in 71 KB):**
   - **9 Verified Hero Blueprints (`Tier 1` Green):** *Tata Nexon EV, Maruti WagonR S-CNG, Tata Punch iCNG (Twin-Cylinder), MG ZS EV (ISO 17840 Ref), Mahindra XUV700 (6-Airbag Boron), Maruti Ertiga S-CNG, Tata Ace CNG, Highway CNG Bus,* and *Local CNG Retrofit Fallback*.
   - **254 Indian Catalog Models (`Tier 2` Amber):** Mapped across **8 verified platform archetypes** with explicit *Peel & Peek* guardrails.
   - **Conservative Fallback (`Tier 3` Red):** Triggered automatically for unlisted wrecks or whenever the 1-tap **`LOCAL CNG KIT`** toggle is active.
3. **Tap-the-Damage Constraint Solver (`src/engine/solver.ts` + `src/engine/geometry.ts`):**
   - Tapping crushed zones (`front`, `rear`, `left`, `right`, `roof`), cycling rollover orientation (`upright`, `side_left`, `side_right`, `inverted`), or selecting trapped seat recalculates:
     - **Backup Shutoff Promotion** when Priority 1 is crushed or ground-pinned.
     - **0% Hazard-Intersection Safe Cut Order (`1 → 2 → 3`)** verified with an **8 px hydraulic shear safety buffer** against all lethal polygons (`hv_battery`, `hv_cable`, `cng_tank`, `cng_line`, `petrol_tank`, `airbag_inflator`, `pretensioner`).
     - **Boron-Steel Tool Warning** when `Basic Cutter` is selected on boron pillars.
4. **Opposite-Water Fire / Leak Override + Haptics (`src/engine/fireProtocol.ts` + `FireBlastOverlay.tsx`):**
   - Giant red **`FIRE / HISS / SMOKE`** button switches immediately into full-screen hazard command:
     - **CNG / Retrofit:** `DO NOT SPRAY WATER ON CYLINDER` + `100 m` blast ring + PRD 104°C jet-flame cone + `45°` upwind approach + triple haptic danger pulse (`[300, 100, 300, 100, 500]`).
     - **EV / Hybrid:** `USE CONTINUOUS LARGE-VOLUME WATER` + `30 m` upwind HF smoke zone + `DO NOT BREACH PACK` + double haptic pulse.
5. **Smart Scanner with Auto-Flashlight, MoRTH Auth & 4W-Only Guard (`QrScannerModal.tsx`):**
   - Smooth `640×480 @ 30fps` camera with offline **`jsQR`** decoding, **automatic flashlight in dim light** (never re-triggers if already on), **MoRTH/Vahan Responder Login** (`101 Fire / 1033 NHAI / 112 SDRF`) for online plate OCR + offline **Green EV Plate detection**, and an automatic **4-Wheeler Vehicles Only** prompt if a 2W/3W is scanned.
6. **Full 4-Language UI + Native Offline Android Voice (`EN / हिन्दी / മലയാളം / தமிழ்`):**
   - Entire UI translated via `src/audio/i18n.ts`; native Android `TextToSpeech` bridge (`window.AndroidTTS`) delivers crisp offline voice commands in the APK (with Web Speech API fallback on browsers).
7. **Golden-Hour `HANDOFF TO 108` + 1-Tap `PRINT SHEET`:**
   - 4-step interactive extrication checklist + copyable **108 Ambulance Trauma Summary Card** and `@media print` 1-page A4 field rescue sheet.

---

## 5. Automated Safety Benchmark (`npm test` — `benchmarks/verify_matrix.test.ts`)

Every commit is verified against **17 automated Vitest suites** covering **384 crash scenarios** (`6 core archetypes × 4 orientations × 8 damage profiles × 2 retrofit modes`) plus **all 263 catalog vehicles**:

| Verification Metric | Verified Result | Target | Status |
| :--- | :--- | :--- | :---: |
| Total Crash Scenarios Evaluated | **384** (plus 263-vehicle fleet tests) | ≥ 160 | **PASS** |
| Total Safe Cuts Verified (8 px Shear Buffer) | **492** cuts across all valid maneuvers | 100% geometric check | **PASS** |
| Hazard-Intersection Cut Rate | **0 / 492 (0.00%)** | 0.00% | **PASS** |
| Primary-Blocked → Backup Shutoff Promotion | **62 / 62 (100%)** (+58 total-crush live warnings) | 100% | **PASS** |
| CNG Fire Opposite-Water Rule (`DO_NOT_SPRAY_WATER` + 100 m) | **9 / 9 (100%)** | 100% | **PASS** |
| EV/Hybrid Fire Opposite-Water Rule (`USE_LARGE_WATER` + 30 m) | **2 / 2 (100%)** | 100% | **PASS** |
| Deterministic Solver Latency (Avg / P95) | **0.013 ms / 0.028 ms** | < 10 ms | **PASS** |
| Offline QR / Plate Lookup Max Latency | **0.046 ms** | < 5 ms | **PASS** |

---

## 6. Rule 02 — Honest Failure Modes & Built-In Safety Guardrails

| Real-World Failure Mode | How Smart X-Ray Handles It Honestly |
| :--- | :--- |
| **Severe crash crush displaces internal cables/inflators** | Non-bypassable **`PEEL & PEEK BEFORE EVERY CUT`** banner + **5-10-20 airbag standoff** + capacitor wait timer; *"Officer-in-Charge Makes Final Call."* |
| **Unverified local workshop CNG retrofits** | 1-tap **`LOCAL CNG KIT`** injects wide red Tier 3 no-cut envelopes across boot, underbody tunnel, and firewall—never guesses pipe routing. |
| **Mangled / unrecognized vehicle** | Intentionally **avoids AI photo-guessing** (a single CNG-vs-EV misclassification is fatal); provides **`UNLISTED WRECK`** Tier 3 Conservative Lock. |
| **Live random number-plate lookup in rural dead zones** | Live plate-to-model lookup requires government **MoRTH Vahan API** + internet (gated behind Responder Login); falls back seamlessly to **offline Rescue QR + 2-tap lookup** in Airplane Mode. |
| **2-wheelers & 3-wheelers** | Scanner detects 2W/3W inputs and prompts responders that Smart X-Ray is strictly for **4-wheeler+ enclosed cabins**. |

---

## 7. Rule 04 — Deployment Ownership & Bharat NCAP 2.0 Scalability

- **Primary Operational Owners:** State Fire & Rescue Services (**101**) and NHAI Highway Incident Management Patrols (**1033**).
- **Hardware Cost:** **₹0** — installs as a **4.64 MB offline Android APK** or PWA on existing responder smartphones and patrol tablets.
- **Bharat NCAP 2.0 (AIS-197 Rev 1, Oct 2027) Alignment:** Directly aligns with India's upcoming **5% Post-Crash Safety pillar** rewarding OEM ISO 17840 rescue sheets and mandatory curtain airbags—allowing automakers to publish standardized JSON packets that automatically upgrade models from **Tier 2 → Tier 1**.

---

## 8. Exact Reproduction & Verification Commands

```bash
# 1. Install dependencies
npm install

# 2. Typecheck (strict TypeScript)
npx tsc --noEmit

# 3. Lint (Oxlint — 0 warnings, 0 errors)
npm run lint

# 4. Run 384-scenario + 263-vehicle automated safety benchmark
npm test

# 5. Build production offline PWA (generates Workbox service worker)
npm run build

# 6. Run locally
npm run dev
```

### Offline Airplane-Mode Verification
1. Open the built PWA (or install `SmartXRay-v1.0.apk` on Android 8.0+).
2. Turn ON **Airplane Mode** (zero Wi-Fi, zero cellular).
3. Open **Smart X-Ray** → pick any of the **263 Indian models** or scan a QR card from `public/qr-test/rescue-qr-sheet.html` → tap crushed zones → toggle **FIRE / HISS / SMOKE** → test 4-language voice & **HANDOFF TO 108**.
