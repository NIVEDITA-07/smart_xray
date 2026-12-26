<div align="center">

# SMART X-RAY
### Offline-First, Crash-Aware Vehicle Extrication & Post-Crash Hazard Cockpit for India

**IIT Madras CoERS Road Safety Innovation Challenge 2027 — Theme 3: Emergency Care that Saves Crash Victims**

![Offline First](https://img.shields.io/badge/Mode-100%25%20Offline%20(Airplane%20Mode)-16A34A?style=for-the-badge)
![Android APK](https://img.shields.io/badge/Android%20APK-4.64%20MB%20(Recommended)-0F172A?style=for-the-badge)
![Indian Fleet](https://img.shields.io/badge/Indian%20Fleet-263%20Models%20in%2071%20KB-EA580C?style=for-the-badge)
![Safety Proof](https://img.shields.io/badge/Hazard%20Cuts-0%2F492%20(0.00%25)-0284C7?style=for-the-badge)
![Languages](https://img.shields.io/badge/Voice%20%26%20UI-EN%20%7C%20HI%20%7C%20ML%20%7C%20TA-7C3AED?style=for-the-badge)

</div>

---

## 1. Theme and Problem

- **Theme:** **Theme 3 — Emergency Care that Saves Crash Victims** *(First-Responder Tools + Vehicle Crashworthiness)*
- **The Problem:** Over **50% of Indian road-crash fatalities occur during the Golden Hour** before hospital arrival. When a victim is pinned inside a mangled vehicle on a rural highway at 2 AM with zero cellular signal, **State Fire & Rescue (101)** and **NHAI Highway Patrol (1033)** crews face three lethal gaps:
  1. **India's "Opposite-Water Rule" Trap:** Identical Indian car bodies (*Maruti Grand Vitara, Tata Punch, Tata Tiago, MG ZS*) are sold in Petrol, CNG, Hybrid, and EV variants—yet their firefighting protocols are **exact opposites**:
     - **EV / Hybrid Battery Fire:** ISO 17840 mandates **continuous large volumes of water** to cool thermal runaway (`30 m` upwind HF smoke zone; never breach the HV pack).
     - **CNG Cylinder Fire:** NFPA & first-responder doctrine explicitly warns **DO NOT SPRAY WATER ON THE CYLINDER**. Water cools the thermally activated Pressure Relief Device (PRD, ~104°C), trapping 200-bar pressure until the tank ruptures violently (shrapnel up to 200 m). Crews must evacuate **100 m** and approach at **45° upwind**.
  2. **India-Specific Structural Hazards Missing in Foreign Apps:** **75 lakh+ CNG vehicles** (including hidden twin under-floor iCNG tanks and unverified local workshop aftermarket CNG kits), **3.23 lakh new EVs** (Jan–Nov 2026, +86.6% YoY), and 6-airbag ultra-high-strength boron-steel SUVs that stall basic hydraulic cutters.
  3. **Static Foreign PDFs Fail on Crushed Cars:** Existing European tools assume an undamaged vehicle—if the front hood is crushed or the car is inverted, primary shutoffs are unreachable and standard cut paths become lethal.

---

## 2. Solution Overview

**Smart X-Ray** is a zero-backend, glove-friendly extrication cockpit (available as a **4.64 MB signed Android APK** and **Offline PWA**) that delivers a **vehicle-specific, damage-adapted shutoff, safe-cut, and fire-suppression plan in under 5 seconds — 100% offline in Airplane Mode**.

### Primary Users & Operational Owners
- **State Fire & Rescue Tenders (101)** — used by the Crew Commander during the mandatory 30–60s Scene Size-Up or en route.
- **NHAI Highway Incident Management Patrols (1033)** & **SDRF / 108 Extrication Teams**.
- **Standards Alignment:** Built on ISO 17840-1 and aligned with **Draft Bharat NCAP 2.0 (AIS-197 Rev 1, Oct 2027)**, which introduces a **5% Post-Crash Safety pillar** rewarding OEM rescue sheets and mandatory curtain airbags.

### Prior-Art Comparison (Our Moat)
| Capability | Euro Rescue | Bliksund CRS | 108/112 Apps | **Smart X-Ray (Ours)** |
| :--- | :---: | :---: | :---: | :---: |
| **Indian Fleet (263 Models in 71 KB)** | Europe-only | Europe / NA | None | **Yes (9 Hero + 254 Catalog)** |
| **Tap-the-Damage Dynamic Recalculation** | Static PDF | Static sheets | None | **Yes (2D Geometry + 8 px Buffer)** |
| **Opposite-Water Fire Override (CNG vs EV)** | Static text | Manual lookup | None | **1-Tap Command + Haptics + Diagram** |
| **Aftermarket Local CNG Kit Guardrail** | None | None | None | **1-Tap Tier 3 Conservative Lock** |
| **100% Offline in Airplane Mode** | Partial | Paid license | Cellular only | **Yes (0 KB Net PWA + 4.64 MB APK)** |
| **Indian Languages (EN/HI/ML/TA)** | European | European | Dispatch only | **Full 4-Language UI + Native TTS** |

---

## 3. How It Works

```mermaid
flowchart TD
    A["Responder Input (< 5 Seconds)"] --> B1["Offline Rescue QR (jsQR + Auto-Flashlight)"]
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

### Core Modules
1. **3-Layer Offline Fleet Engine (`src/data/vehicles/`):** Classifies every vehicle deterministically into **Tier 1 (`T1 VERIFIED` Green — 9 Hero Blueprints)**, **Tier 2 (`T2 PLATFORM` Amber — 254 Catalog Models mapped to 8 Archetypes)**, or **Tier 3 (`T3 CONSERVATIVE` Red — Unlisted Wreck / Local CNG Retrofit)**.
2. **2D Constraint Solver (`src/engine/geometry.ts`, `solver.ts`):** Rejects any cut intersecting or passing within an **8 px hydraulic shear clearance buffer** of `hv_battery`, `hv_cable`, `cng_tank`, `cng_line`, `petrol_tank`, `airbag_inflator`, or `pretensioner`; promotes backup shutoffs when Priority 1 is crushed or ground-pinned; warns when `Basic Cutter` hits boron steel.
3. **Opposite-Water Fire Command (`src/engine/fireProtocol.ts`, `FireBlastOverlay.tsx`):** 1-tap `FIRE / HISS / SMOKE` switches to CNG `DO NOT SPRAY WATER` (`100 m` blast ring + triple haptic pulse) or EV/Hybrid `USE LARGE WATER` (`30 m` HF smoke zone + double haptic pulse).
4. **Night-Ready Scanner (`QrScannerModal.tsx`, `qrPlateScanner.ts`):** Smooth `640×480 @ 30fps` camera with **auto-flashlight in dim light**, **MoRTH/Vahan Responder Login** for plate OCR + offline Green EV plate detection, offline **`jsQR`** Rescue QR decoding, and a **4-Wheeler Only** guard blocking 2W/3W scans.
5. **Multilingual Voice, Handoff & Print (`src/audio/`, `Handoff108Modal.tsx`):** Full 4-language UI (`EN / हिन्दी / മലയാളം / தமிழ்`), native Android offline TTS bridge (`window.AndroidTTS`), `READY IN X.Xs` telemetry HUD, `HANDOFF TO 108` Golden-Hour checklist, and `@media print` 1-page field sheet.

---

## 4. Setup and Run

### Recommended for Judges: Install the Native Android APK (Best Experience)
We recommend testing on an Android phone (Android 8.0+ / API 26+) for **native offline 4-language voice, hardware auto-flashlight, haptic danger pulses, and true Airplane Mode**:

1. **Direct APK Download:** [**Download SmartXRay-v1.0.apk (4.64 MB)**](https://github.com/NIVEDITA-07/smart_xray/raw/main/releases/SmartXRay-v1.0.apk)
2. Install on your Android phone (allow *"Install from unknown sources"* if prompted).
3. Turn ON **Airplane Mode** and open **Smart X-Ray**.

#### 60-Second Judge Walkthrough
1. **Launch & Language Switch:** Watch the animated X-Ray boot splash → note **`263 INDIAN MODELS • 71 KB • 0 KB NET`** → switch **`EN | हिन्दी | മലയാളം | தமிழ்`**.
2. **Vehicle Lookup:** Tap **Scan** (opens in Number Plate mode; tap `1-TAP DEMO LOGIN` → enter/scan `KL-75-F-6747` for *Grand Vitara Hybrid*, or switch to `SCAN QR` using `public/qr-test/rescue-qr-sheet.html`), OR 2-tap **`Tata Punch iCNG`**.
3. **Tap-the-Damage:** Tap **`FRONT`** on the car outline → watch backup shutoff promotion, recalculated green cuts, and hear native voice.
4. **Opposite-Water Fire Mode:** Tap **`FIRE / HISS / SMOKE`** on *Punch iCNG* (`NO WATER • 100M`) vs *Nexon EV* (`LARGE WATER • 30M`).
5. **108 Handoff & Print:** Tap **`HANDOFF TO 108`** or **`PRINT SHEET`**.

### Alternative: Run Locally as Web PWA (Developers / Laptop)
```bash
# Prerequisites: Node.js 20+ and npm 10+
git clone https://github.com/NIVEDITA-07/smart_xray.git
cd smart_xray
npm install

# Verify TypeScript, Linter, and Automated Safety Benchmark
npx tsc --noEmit
npm run lint
npm test

# Run locally or build offline PWA
npm run dev          # Local dev server (press F12 -> Mobile view for best preview)
npm run build        # Production PWA build with Workbox offline precache
```

---

## 5. Data and Components (With Cost)

### Offline Datasets & Schemas (Zero Cloud Dependency)
| Dataset / Artifact | Path | Footprint | Description |
| :--- | :--- | :---: | :--- |
| **9 Verified Hero Blueprints** | `src/data/vehicles/*.json` | ~38 KB | Exact ISO 17840-1 coordinates for *Tata Nexon EV, Maruti WagonR S-CNG, Tata Punch iCNG, MG ZS EV, Mahindra XUV700, Maruti Ertiga S-CNG, Tata Ace CNG, Highway CNG Bus, Retrofit Fallback* |
| **All-India Vehicle Index** | `src/data/vehicles/indiaCatalog.json` | 33.9 KB | 263 Indian passenger & commercial models (Maruti, Tata, Hyundai, Mahindra, Kia, Toyota, MG, BYD, Honda, etc.) |
| **8 Shared Platform Archetypes** | `src/data/vehicles/archetypes.json` | 37.2 KB | Shared Indian chassis/powertrain hazard & cut envelopes (`EV`, `CNG_BOOT_SINGLE`, `CNG_TWIN`, `STRONG_HYBRID_DUAL`, `ICE_6AIRBAG_BORON`, commercial CNG van/bus) |
| **Demo Plates & Rescue QR Sheet** | `src/data/vehicles/index.ts`, `public/qr-test/rescue-qr-sheet.html` | ~18 KB | 25 Indian demo plate mappings + printable offline ISO/IEC 18004 QR cards |

### Software Stack & Deployment Cost Breakdown
| Component | Technology / Item | Unit Cost | Notes |
| :--- | :--- | :---: | :--- |
| **Hardware (Field Devices)** | Existing 101 Fire / 1033 NHAI Android phones & tablets | **₹0** | Runs offline as a 4.64 MB APK or PWA; zero new hardware required |
| **Core App & PWA** | React 19, TypeScript, Vite, Tailwind CSS, `vite-plugin-pwa` | **₹0 (Open Source)** | Workbox full-asset precaching; 0 KB runtime network usage |
| **Native Android Wrapper** | Capacitor Android + Native `android.speech.tts` Bridge | **₹0 (Open Source)** | Offline 4-language TTS, hardware auto-flashlight, haptic alerts |
| **Offline QR & Plate OCR** | `jsQR` (offline) + `tesseract.js` (on-demand plate OCR) | **₹0 (Open Source)** | Zero recurring API fees in offline mode |
| **60-Day District Pilot** | Fire-academy schematic audit, regional voice QA & workshops | **~₹1.5–3 Lakh** | One-time validation cost; zero recurring cloud/SMS charges |

---

## 6. Results (Tests, Conditions, Numbers & Where It Fails)

### Test Conditions
- **Test Harness:** Headless Vitest (`benchmarks/verify_matrix.test.ts` — **17 automated suites**).
- **Matrix Scope:** **384 crash scenarios** (`6 core profiles × 4 orientations [upright, side_left, side_right, inverted] × 8 damage combinations [none → total crush] × 2 aftermarket CNG toggle states`) **+ all 263 catalog vehicles**.
- **Geometric Invariant:** Every recommended cut line is verified against every lethal hazard polygon with an **8 px shear clearance buffer**.

### Verified Benchmark Numbers (`npm test`)
| Verification Metric | Verified Result | Target | Status |
| :--- | :--- | :--- | :---: |
| Total Crash Scenarios Evaluated | **384** (+ 263-vehicle fleet tests) | ≥ 160 | **PASS** |
| Total Safe Cuts Verified (8 px Shear Buffer) | **492** cuts across valid maneuvers | 100% geometric check | **PASS** |
| Hazard-Intersection Cut Rate | **0 / 492 (0.00%)** | 0.00% | **PASS** |
| Primary-Blocked → Backup Shutoff Promotion | **62 / 62 (100%)** (+58 total-crush live warnings) | 100% | **PASS** |
| CNG Fire Opposite-Water Rule (`DO_NOT_SPRAY_WATER` + 100 m) | **9 / 9 (100%)** | 100% | **PASS** |
| EV/Hybrid Fire Opposite-Water Rule (`USE_LARGE_WATER` + 30 m) | **2 / 2 (100%)** | 100% | **PASS** |
| Deterministic Solver Latency (Avg / P95) | **0.017 ms / 0.042 ms** | < 10 ms | **PASS** |
| Offline QR / Plate Lookup Max Latency | **0.075 ms** | < 5 ms | **PASS** |
| Static Analysis (`tsc --noEmit` & `oxlint`) | **0 errors, 0 warnings** (32 files, 116 rules) | 0 | **PASS** |

### Where It Fails (Honest Rule 02 Failure Modes & Guardrails)
| Known Limitation / Failure Mode | Built-In Safety Guardrail |
| :--- | :--- |
| **Extreme crash crush shifts internal HV cables or inflators** | Non-bypassable **`PEEL & PEEK BEFORE EVERY CUT`** banner + **5-10-20 airbag standoff** + capacitor wait timer; *"Officer-in-Charge Makes Final Call."* |
| **Unverified local workshop aftermarket CNG retrofits** | 1-tap **`LOCAL CNG KIT`** applies wide Tier 3 no-cut envelopes across boot, underbody tunnel, and firewall—never guesses pipe routing. |
| **Unrecognized / severely mangled cars** | Intentionally **rejects AI car-photo guessing** (a single CNG-vs-EV misclassification is fatal); enforces **`UNLISTED WRECK`** Tier 3 Conservative Lock. |
| **Live random number-plate lookup in rural dead zones** | Live plate-to-model lookup requires government **MoRTH Vahan API** + internet (gated behind Responder Auth); falls back cleanly to **offline Rescue QR + 2-tap lookup** in Airplane Mode. |
| **2-wheelers & 3-wheelers** | Scanner detects 2W/3W queries and explicitly prompts responders that Smart X-Ray is strictly for **4-wheeler+ enclosed cabins**. |

---

## 7. Demo and Pitch Links

- **Demo Video (Live Real-Vehicle Walkthrough):** [Watch Demo Video on Google Drive][https://drive.google.com/file/d/1QKkUxadDWZmzbGD-8v9mZT86zXFowOQG/view?usp=drive_link](https://drive.google.com/file/d/1QKkUxadDWZmzbGD-8v9mZT86zXFowOQG/view?usp=drive_link)
- **Pitch Deck (PDF):** [View Smart X-Ray Pitch Deck (`docs/Smart_X-Ray_Pitch_Deck.pdf`)](https://github.com/NIVEDITA-07/smart_xray/blob/main/docs/Smart_X-Ray_Pitch_Deck.pdf)
- **Android APK (Recommended for Live Testing):** [SmartXRay-v1.0.apk (4.64 MB Direct Download)](https://github.com/NIVEDITA-07/smart_xray/raw/main/releases/SmartXRay-v1.0.apk)
- **GitHub Repository:** https://github.com/NIVEDITA-07/smart_xray

---

## 8. Team — Who Built What

| Member | Role | Core Ownership & Deliverables |
| :--- | :--- | :--- |
| **Member 1** | **Core Algorithms, Vision & Verification Lead** | 2D computational geometry engine with 8 px shear buffer (`src/engine/geometry.ts`), crash-aware extrication solver (`solver.ts`), Opposite-Water fire state machine (`fireProtocol.ts`), offline QR/plate matcher & 4W-only guard (`qrPlateScanner.ts`), and 384-scenario Vitest safety benchmark (`benchmarks/verify_matrix.test.ts`). |
| **Member 2** | **Cockpit UI, Audio, PWA & Android APK Lead** | Minimal White Mode glove-friendly UI (`src/components/*`), interactive ISO 17840 / Traffic-Light SVG renderer (`XRayCanvas.tsx`), Opposite-Water diagrams (`FireBlastOverlay.tsx`), 4-language full UI i18n + native Android TTS & haptics (`src/audio/*`), animated splash/scan loader, 108 Handoff, Print Card, PWA & signed Android APK. |
| **Member 3** | **Indian Fleet Data, Rescue QR & Field QA Lead** | 9 verified ISO 17840 hero vehicle blueprints, 8 shared Indian platform archetypes, 263-vehicle All-India catalog (`src/data/vehicles/*`), Tier 1/2/3 confidence classification, printable offline Rescue QR sheet (`public/qr-test/rescue-qr-sheet.html`), and Airplane-Mode field QA. |
| **Member 4** | **Research, Documentation, Pitch & Demo Lead** | MoRTH / PIB / Bharat NCAP 2.0 policy research, Rule 02 failure-mode analysis, submission `README.md`, Pitch Deck design, and 2-minute live real-vehicle Demo Video production. |


--------------
> **Note on Demo Video vs. Latest Build UI:** The submitted demo video was recorded on the earlier UI build prior to commit `56956c4` and the updated APK. Opening the latest repository or APK shows the updated UI plus added safety hardening (fire-mode cut lockout, guaranteed voice suffix, deduplicated retrofit hazards, and strict plate prefix matching). Core extrication logic, the 263-model offline catalog, and Opposite-Water rules remain identical.
