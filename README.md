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

> **Executive Summary:** **Smart X-Ray** is a zero-backend, glove-friendly extrication cockpit built for **Indian Fire & Rescue Tenders (101)**, **NHAI Highway Patrols (1033)**, **SDRF**, and **108 Extrication Crews**. When a victim is pinned inside a crushed vehicle on a rural highway at 2 AM with zero cellular signal, Smart X-Ray delivers a **vehicle-specific, crash-adapted shutoff, safe-cut, and fire-suppression plan in under 5 seconds**.

---

## 1. Judge's 60-Second Quick-Start Guide

### Recommended: Install the Native Android APK (Best Experience)
We strongly recommend testing on an Android phone (Android 8.0+ / API 26+) using our signed APK so you can experience **native offline 4-language voice (`AndroidTTS`), hardware auto-flashlight in dim light, haptic danger pulses, and true Airplane Mode**:

1. **Download APK directly from this repo:** [**Download SmartXRay-v1.0.apk (4.64 MB)**](https://github.com/NIVEDITA-07/smart_xray/raw/main/releases/SmartXRay-v1.0.apk)
2. Tap the downloaded APK on your Android phone → allow *"Install from unknown sources"* if prompted → **Install**.
3. Turn ON **Airplane Mode** (zero Wi-Fi, zero mobile data) and open **Smart X-Ray**.

### Alternative: Instant Web PWA Preview (Laptop / Mobile Browser)
- Run locally via `npm install && npm run dev` (or open the deployed PWA URL on Chrome/Edge).
- For best mobile preview on desktop, press `F12` → toggle **Device Toolbar (Mobile View)**.
- Printable offline Rescue QR test cards are included at `public/qr-test/rescue-qr-sheet.html`.

### 5-Step Judge Evaluation Walkthrough (~60 Seconds)
1. **Launch & Language Switch (10s):** Watch the animated X-Ray boot splash → note the live **`263 INDIAN MODELS • 71 KB CATALOG • 0 KB NET`** telemetry bar → tap **`EN | हिन्दी | മലയാളം | தமிழ்`** to see the entire UI translate live.
2. **Instant Vehicle Lookup (10s):** Pick **`Tata Punch iCNG`** (2 taps) *or* open **Scan QR / Number Plate** (scan any card from `public/qr-test/rescue-qr-sheet.html`, or switch to **Number Plate** → tap `1-TAP DEMO LOGIN` → enter/scan `KL-75-F-6747` for *Maruti Grand Vitara Hybrid*). Note the green **`READY IN X.Xs`** HUD timer.
3. **Tap-the-Damage Recalculation (15s):** Tap **`FRONT`** on the car outline to mark it crushed → watch the solver automatically promote the reachable backup shutoff, recalculate **0%-hazard green cut lines (`1 → 2 → 3`)**, and speak hands-free instructions aloud. Toggle **`LOCAL CNG`** to see Tier 3 conservative no-cut envelopes lock boot, underbody, and firewall.
4. **India's "Opposite-Water Rule" Fire Override (15s):** Tap the giant red **`FIRE / HISS / SMOKE`** button on *Punch iCNG* → triggers **`DO NOT SPRAY WATER — EVACUATE 100M`** + 100 m blast ring + triple haptic pulse. Now switch to **`Tata Nexon EV`** and tap **`FIRE / HISS / SMOKE`** → flips to **`USE CONTINUOUS LARGE-VOLUME WATER — 30M SMOKE ZONE`**.
5. **108 Trauma Handoff & Print Backup (10s):** Tap **`HANDOFF TO 108`** to view the interactive Golden-Hour Checklist and copyable paramedic summary card, or tap **`PRINT SHEET`** for a 1-page A4 field backup.

---

## 2. The Problem — Why Indian Highway Rescues Lose Golden-Hour Minutes

Over **50% of Indian road crash fatalities occur during the Golden Hour** before hospital arrival. Modern multi-fuel vehicles turn routine hydraulic extrication into a high-risk guessing game:

- **India's "Opposite-Water Rule" Trap:** Identical Indian car bodies (*Tata Punch, Maruti Grand Vitara, Tata Tiago, MG ZS*) are sold in Petrol, Factory/Twin CNG, Hybrid, and EV variants—yet their firefighting protocols are **exact opposites**:
  - **Burning EV / Hybrid Battery:** ISO 17840 mandates **continuous large volumes of water** to cool thermal runaway (`30 m` upwind HF smoke zone; never breach the HV pack).
  - **Burning CNG Cylinder:** NFPA & first-responder doctrine explicitly warns **DO NOT SPRAY WATER ON THE CYLINDER**. Water cools the thermally activated Pressure Relief Device (PRD, ~104°C), trapping 200-bar gas pressure until the tank ruptures violently (shrapnel up to 200 m). Crews must evacuate to **100 m** and approach only at **45° upwind**.
- **India-Specific Structural Traps Missing in Foreign Tools:**
  - **75 lakh+ CNG vehicles** on Indian roads (including hidden under-floor twin-cylinder iCNG packs and unverified local workshop aftermarket CNG kits).
  - **Rapid EV & Boron-Steel Growth:** 3.23 lakh electric cars registered Jan–Nov 2026 (+86.6% YoY) plus 6-airbag boron-steel SUVs that stall or shatter basic cutters.
- **Static PDFs Break on Real Wrecks:** Foreign rescue apps only show undamaged cars—when a front bonnet is crushed or a vehicle is inverted, primary shutoffs are blocked and standard cut paths become lethal.

---

## 3. Prior-Art Comparison — Our Moat & Advantages

| Capability | Euro Rescue (Euro NCAP) | Bliksund CRS | 108 / 112 Dispatch Apps | **Smart X-Ray (Ours)** |
| :--- | :---: | :---: | :---: | :---: |
| **Indian Fleet Coverage (263 Models in 71 KB)** | Europe-focused | Europe / NA | None | **Yes (9 Hero + 254 Catalog)** |
| **Tap-the-Damage Dynamic Recalculation** | Static undamaged PDF | Static diagrams | None | **Yes (2D Geometry + 8 px Buffer)** |
| **Opposite-Water Fire Override (CNG vs EV)** | Static text sheet | Manual lookup | None | **1-Tap Command + Haptics + Diagram** |
| **Aftermarket Local CNG Kit Guardrail** | None | None | None | **1-Tap Tier 3 Conservative Lock** |
| **100% Offline in Airplane Mode** | Partial PDF cache | Paid license | Requires cellular | **Yes (0 KB Net PWA + 4.64 MB APK)** |
| **Hands-Free Indian Languages (EN/HI/ML/TA)** | European languages | European languages | Dispatch only | **Full 4-Language UI + Native TTS** |
| **Hardware Cost** | Free (wrong fleet) | Paid enterprise | N/A | **₹0 (Existing 101/1033 phones)** |

---

## 4. System Architecture (3-Layer Offline Engine + Crash-Aware Solver)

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

---

## 5. Key Engineering Highlights

- **3-Layer All-India Offline Engine (263 Models in 71 KB):**
  - **Tier 1 (`T1 VERIFIED` — Green):** 9 deep-dived hero blueprints (*Tata Nexon EV, Maruti WagonR S-CNG, Tata Punch iCNG, MG ZS EV, Mahindra XUV700, Maruti Ertiga S-CNG, Tata Ace CNG, Highway CNG Bus, Retrofit Fallback*).
  - **Tier 2 (`T2 PLATFORM` — Amber):** 254 Indian vehicle variants mapped cleanly to 8 shared platform archetypes with mandatory *Peel & Peek*.
  - **Tier 3 (`T3 CONSERVATIVE` — Red):** Unlisted wrecks or 1-tap `LOCAL CNG KIT` wide no-cut safety lock.
- **Deterministic 2D Geometry Solver (`src/engine/geometry.ts` + `solver.ts`):** Exact segment-vs-polygon intersection with an **8 px hydraulic shear safety buffer** against `hv_battery`, `hv_cable`, `cng_tank`, `cng_line`, `petrol_tank`, `airbag_inflator`, and `pretensioner`.
- **Smart Night-Ready Scanner (`QrScannerModal.tsx`):** Smooth `640×480 @ 30fps` camera with offline `jsQR`, **auto-flashlight in dim light** (never re-triggers if already on), **MoRTH/Vahan Responder Login** (`101 Fire / 1033 NHAI / 112 SDRF`) for online plate OCR + offline Green EV plate detection, and a **4-Wheeler Vehicles Only** guard blocking 2W/3W scans.
- **Native Android Offline Voice + Haptics:** `MainActivity.java` bridges `window.AndroidTTS` directly to Android's native `TextToSpeech` engine (upgraded high-quality English command voice + Hindi, Malayalam, Tamil) paired with distinct CNG/EV haptic vibration alerts.

---

## 6. Automated Safety Benchmark (`npm test` — `benchmarks/verify_matrix.test.ts`)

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

## 7. Rule 02 — Honest Failure Modes & Safety Guardrails

| Real-World Failure Mode | How Smart X-Ray Handles It Honestly |
| :--- | :--- |
| **Severe crush displaces internal cables/inflators** | Non-bypassable **`PEEL & PEEK BEFORE EVERY CUT`** banner + **5-10-20 airbag standoff** + capacitor wait timer; *"Officer-in-Charge Makes Final Call."* |
| **Unverified local workshop CNG retrofits** | 1-tap **`LOCAL CNG KIT`** injects wide red Tier 3 no-cut envelopes across boot, underbody tunnel, and firewall—never guesses pipe routing. |
| **Mangled / unrecognized vehicle** | Intentionally **rejects AI car-photo guessing** (a single CNG-vs-EV misclassification is fatal); enforces deterministic **`UNLISTED WRECK`** Tier 3 Conservative Lock. |
| **Live random plate lookup in rural dead zones** | Requires government **MoRTH Vahan API** + internet (gated behind Responder Login); seamlessly falls back to **offline Rescue QR + 2-tap lookup** in Airplane Mode. |
| **2-wheelers & 3-wheelers** | Automatically detects 2W/3W scans and prompts responders that Smart X-Ray is strictly for **4-wheeler+ enclosed cabins**. |

---

## 8. Rule 04 — Deployment Ownership & Bharat NCAP 2.0 Alignment

- **Operational Owners:** State Fire & Rescue Services (**101**) and NHAI Highway Incident Management Patrols (**1033**).
- **Hardware Cost:** **₹0** — deploys on existing responder Android smartphones and patrol tablets.
- **Bharat NCAP 2.0 (AIS-197 Rev 1, Oct 2027):** Aligns directly with India's upcoming **5% Post-Crash Safety pillar** rewarding OEM ISO 17840 rescue sheets and mandatory curtain airbags—enabling OEMs to publish JSON rescue packets that automatically upgrade models from **Tier 2 → Tier 1**.

---

## 9. Developer Reproduction Commands

```bash
npm install          # Install dependencies
npx tsc --noEmit     # Strict TypeScript check (0 errors)
npm run lint         # Oxlint check (0 warnings, 0 errors)
npm test             # Run 17 Vitest safety suites (384 scenarios + 263 vehicles)
npm run build        # Production offline PWA build (Workbox precache)
npm run dev          # Local development server
```
