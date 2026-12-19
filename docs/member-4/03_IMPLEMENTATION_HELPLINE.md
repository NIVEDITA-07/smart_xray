# Member 4 — Implementation Helpline & Judge-Winning Blueprint

## 1. Card 01: `docs/IDEA_SUBMISSION.md` (REQUIRED — 8 Exact Points)
Write a crisp, high-impact document ready to export as PDF/Doc/PPT covering all **8 required points**:
1. **Theme:** Theme 3 — Emergency Care that Saves Crash Victims.
2. **Problem definition:** 2–3 sharp sentences on Golden-Hour extrication delays and fatal EV vs CNG firefighting confusion on Indian highways.
3. **Road users and place:** Trapped crash victims + 101 Fire & Rescue / 1033 NHAI Highway Patrol / SDRF / 108 crews on Indian highways (especially at night/rural zero-connectivity zones).
4. **Proposed solution:** Smart X-Ray — offline-first, <5s, glove-ready PWA with Tap-the-Damage recalculation, Opposite-Water Fire Command, and multilingual voice.
5. **Novelty:** Opposite-Water Rule, crash-aware geometric solver (not static PDFs), Indian twin-cylinder iCNG & aftermarket CNG retrofit support, Night Traffic-Light + ISO 17840 modes.
6. **Road safety impact:** Target outcome (<5s hazard/cut lookup, 0% lethal hazard-cut intersection, zero water-on-CNG-PRD errors) and how we measure it (160+ scenario Vitest audit).
7. **Evidence:** PIB EV crashes (`5,594` in 2023 → `10,454` in 2025), `75L+` CNG vehicles (1 in 4 new cars), `3.23L` EVs in 2026, NFPA/ISO 17840-1 fire doctrine.
8. **Feasibility:** Deployed by State Fire Services (101) & NHAI Highway Patrols (1033) on existing phones/tablets (`₹0` new hardware), aligned with Bharat NCAP 2.0 (AIS-197 Rev 1, Oct 2027, 5% Post-Crash Safety pillar).

---

## 2. Card 02: `README.md` (8 Mandatory Sections from Submission PDF)
Structure `README.md` with these **exact 8 sections** so evaluators can grade every rubric item in seconds:
1. **Theme and problem** (include Prior-Art comparison table vs Euro Rescue, Bliksund CRS, 108/112)
2. **Solution overview** (who uses it, <5s Airplane Mode, Opposite-Water Rule, Peel & Peek)
3. **How it works** (4-layer architecture, 2D ray-casting/segment-polygon geometry solver, backup shutoff promotion)
4. **Setup and run** (`npm install`, `npm run build`, `npm test`, `npm run preview`, Airplane Mode PWA steps)
5. **Data or components** (6 Indian RHD ISO 17840-1 vehicle JSON profiles, `₹0` hardware cost)
6. **Results** (`<!-- BENCHMARK_TABLE_PLACEHOLDER -->` + Honest Failure Modes table showing where it fails & mitigations)
7. **Demo and pitch links** (`<!-- DEMO_VIDEO_LINK_PLACEHOLDER -->`, `<!-- PITCH_DECK_LINK_PLACEHOLDER -->`, `<!-- LIVE_URL_PLACEHOLDER -->`)
8. **Team** (Member 1–4 roles & owned deliverables)

---

## 3. Card 03: `docs/DEMO_SCRIPT.md` (<= 2:00 Min Screen Recording, NOT Slides)
- **First 20 seconds (`0:00–0:20`):** The problem on a real Indian road / scenario (EV vs CNG Opposite-Water trap + crushed door blocking primary shutoff).
- **Next 70 seconds (`0:20–1:30`):** Live software screen recording in **Airplane Mode** (`100% OFFLINE ACTIVE` badge, scan/tap `KL-07-EV-2026` → tap Front+Right damage → watch backup shutoff + green cuts recalculate → trigger `FIRE / HISS / SMOKE` EV Large Water → switch to `MH-12-CNG-4410` / `LOCAL CNG KIT` → trigger `DO NOT SPRAY WATER` + 100m blast ring + Voice Commander).
- **Last 30 seconds (`1:30–2:00`):** Safety impact (160+ scenario 0% hazard-overlap proof, Peel & Peek, `₹0` hardware) and Bharat NCAP 2.0 (Oct 2027) next steps.

---

## 4. Card 04: Pitch Deck Outline (<= 10 Slides, <= 50 MB PDF/PPT, **MUST Start with Novelty**)
Follow the exact **8 official topics** from Card 04 of the PDF:
1. **Slide 1 — Novelty** *(Must be first!)*: India's Opposite-Water Rule + Crash-Aware X-Ray Solver (why static PDFs fail).
2. **Slide 2 — The Solution**: <5s Airplane-Mode PWA, Tap-the-Damage, Night Traffic-Light + ISO 17840, EN/HI/ML Voice.
3. **Slide 3 — Current Stage**: Working PoC (6 Indian RHD vehicles, 2D geometry solver, PWA offline cache).
4. **Slide 4 — Road Safety Impact**: <5s lookup, 0% hazard-cut overlap across 160+ crash states, 100m CNG blast protection.
5. **Slide 5 — Feasibility & Adoption**: 101 Fire & 1033 NHAI Patrols, `₹0` hardware cost, pilot path.
6. **Slide 6 — Scalability**: District → State → National NHAI rollout + Bharat NCAP 2.0 (Oct 2027, 5% Post-Crash Safety pillar).
7. **Slide 7 — Team**: 4-member engineering split & skills.
8. **Slide 8 — Roadmap**: Field validation with Fire/NHAI crews, OEM ISO 17840 ingestion, regional language expansion.
*(Optional Slide 9–10: Honest Failure Modes & Live Architecture visual — keep total `<= 10` slides and `<= 50 MB`.)*
