# Member 4 — Implementation Helpline & Judge-Winning Blueprint

## 1. `README.md` Required Sections
1. **Hero & Problem Statement:** Indian highway extrication gap for Fire & Rescue (101), NHAI Highway Patrol (1033), SDRF, and 108 crews — EV crashes nearly doubled (`5,594` in 2023 → `10,454` in 2025, PIB), `75L+` CNG vehicles (1 in 4 new cars sold), `3.23L` EVs in 2026, twin-cylinder iCNG, and unmapped aftermarket CNG retrofits.
2. **Core Innovations (<5s Airplane Mode):**
   - Zero-Reading OLED UI (`>= 56px` glove targets)
   - Tap-the-Damage Crash-Aware Rerouting
   - Opposite-Water Rule (CNG vs EV Fire)
   - Peel & Peek Safety Doctrine (`5-10-20` airbag standoff, Officer-in-Charge final call) + Multilingual Walkie-Talkie Voice (`EN` / `HI` / `ML`)
3. **Prior-Art Comparison Table:** Compare **Smart X-Ray** vs **Euro Rescue** vs **Bliksund CRS** vs **108/112 Dispatch Apps** (Offline Airplane Mode, Crash Rerouting, Indian CNG/iCNG/Retrofit, Opposite-Water Rule, RHD India Layout, Multilingual Voice, Cost).
4. **Safety Verification Benchmark (`<!-- BENCHMARK_TABLE_PLACEHOLDER -->`)**
5. **Honest Failure Modes & Mitigations (Rule 02):**
   - Unlisted/Aftermarket CNG Wrecks → Conservative Retrofit Fallback
   - Extreme Multi-Zone Crush → Manual Spread/Peel Lock
   - Damaged Primary Shutoff → Priority 2/3 Auto-Promotion
   - Basic Hydraulic Cutter vs Boron Steel → Tool Warning + Relief Cut
6. **Deployment Owner & Bharat NCAP 2.0 (Oct 2027) Alignment (Rule 04):**
   - NHAI 1033 Patrol Tablets & State Fire Services (101) (`₹0` hardware cost), aligned with **Bharat NCAP 2.0 (AIS-197 Rev 1, Oct 2027)** introducing a **5% Post-Crash Safety pillar** rewarding OEM rescue sheets & mandatory curtain airbags.
7. **Quick Start & Airplane-Mode Verification:** `npm install`, `npm run build`, `npm test`, `npm run preview`.

---

## 2. `docs/DEMO_SCRIPT.md` — Strictly Timed 2:00-Minute IITM Format
- **`0:00 – 0:20` (Hook & Problem):** Show why static PDF rescue sheets fail on Indian highways at night in heavy rescue gloves, and how spraying water on a CNG PRD fire vs withholding water on an EV fire is fatal.
- **`0:20 – 1:30` (Live Airplane-Mode Demo):**
  1. Show Airplane Mode ON + `100% OFFLINE ACTIVE` badge.
  2. Tap/Scan `KL-07-EV-2026` (Tata Nexon EV) → Tap Front + Right damage → Show Priority 2 backup shutoff promotion + rerouted green `1→2→3` cut sequence.
  3. Tap `FIRE / HISS / SMOKE` → Show EV `USE CONTINUOUS LARGE-VOLUME WATER` + 30m upwind zone.
  4. Switch to `MH-12-CNG-4410` (WagonR S-CNG) or toggle `LOCAL CNG KIT` → Tap `FIRE / HISS / SMOKE` → Show `DO NOT SPRAY WATER` + 100m blast ring + PRD 104°C jet flame + 45° approach + Voice Commander.
- **`1:30 – 2:00` (Proof & Impact):** Show 160+ scenario `verify_matrix` 0% hazard-overlap result, Peel & Peek doctrine, and Bharat NCAP 2.0 (Oct 2027) deployment readiness.

## 3. 9-Slide Pitch Deck Checklist
1. Title & Mission (101 / 1033)
2. The Indian Highway Extrication Crisis
3. Why Existing Tools Fail (Euro Rescue / Bliksund vs India)
4. Smart X-Ray Architecture (<5s Airplane Mode)
5. The Opposite-Water Rule (CNG vs EV)
6. Crash-Aware Geometry & Backup Shutoff Engine
7. 160+ Scenario Safety Audit (0% Hazard Overlap)
8. Field Deployment & Bharat NCAP 2.0 (Oct 2027)
9. Team & Ask
