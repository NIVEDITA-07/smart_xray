# Member 4 Build Guide — Docs, Pitch Deck & Video (Docs/Pitch)

**Branch:** `feat/docs-video`  
**Owned Paths:** `README.md`, `docs/**` (DO NOT overwrite `docs/MEMBER_1_GUIDE.md`, `docs/MEMBER_2_GUIDE.md`, `docs/MEMBER_3_GUIDE.md`, or `docs/MEMBER_4_GUIDE.md`)  
**AI Trigger Prompt:** *"Read GEMINI.md and docs/MEMBER_4_GUIDE.md, then write README.md and docs/DEMO_SCRIPT.md."*

---

## 1. Branch Setup & Push Commands
```bash
git checkout feat/docs-video
# Work only on README.md and docs/ (excluding MEMBER_X_GUIDE.md files)
git add README.md docs/DEMO_SCRIPT.md
git commit -m "docs: add judge-winning README, benchmark placeholder, honest failure modes, and 2-min demo script"
git push -u origin feat/docs-video
```

> **Note:** No `npm install` or build is needed on your branch for documentation work.

---

## 2. Deliverables & Exact Specifications

### A. `README.md` (Judge-Winning Root Documentation)
Include all of the following sections clearly structured for IIT Madras CoERS Road Safety Innovation Challenge 2027 (Theme 3: Emergency Care) judges:
1. **Problem & Indian Highway Context:**
   - Indian EV & CNG vehicle growth, aftermarket CNG retrofit risks, and golden-hour extrication delays for Fire & Rescue (101) and NHAI Highway Patrol (1033).
2. **Core Innovations:**
   - **<5s Zero-Reading Workflow** in **100% Airplane Mode** (PWA precached).
   - **Tap-the-Damage Crash-Aware Rerouting** (automatic backup shutoff promotion + hazard-free cut sequence).
   - **Opposite-Water Rule** (`DO_NOT_SPRAY_WATER` + 100m evacuation + PRD 104°C blast warning for CNG vs. `USE_LARGE_WATER` + 30m upwind smoke zone for EV).
   - **Peel & Peek Safety Doctrine** & **Multilingual Walkie-Talkie Voice** (`EN` / `HI` / `ML`).
3. **Prior-Art Comparison Table:**
   - Compare **Smart X-Ray** vs **Euro Rescue** vs **Bliksund CRS** across: Offline Airplane Mode, Crash-Damage Rerouting, Indian CNG/iCNG/Retrofit Support, Opposite-Water Fire Protocol, RHD India Layout, Multilingual Voice, Cost.
4. **Safety Verification Benchmark Table (Placeholder):**
   - Include a clearly marked `<!-- BENCHMARK_TABLE_PLACEHOLDER -->` section ready to receive Member 1's `npm test` (`benchmarks/verify_matrix.test.ts`) Markdown output table after merge.
5. **Honest Failure Modes & Mitigations (Rule 02):**
   - Table covering: Unlisted/Aftermarket CNG Wrecks (Conservative Fallback), Extreme Multi-Zone Crush (Manual Spread/Peel Lock), Damaged Primary Shutoff (Priority 2/3 Auto-Promotion), Basic Hydraulic Cutter vs Boron Steel (Tool Warning + Relief Cut), Dead/Gloved Phone Screen (56px OLED + Voice).
6. **Deployment Owner & Bharat NCAP 2.0 (Oct 2027) Alignment (Rule 04):**
   - Deployment path for NHAI 1033 & State Fire Services (101), alignment with Bharat NCAP 2.0 Rescue QR & ISO 17840-1 rescue sheets.
7. **Quick Start & Airplane-Mode Setup Commands:**
   - `npm install`, `npm run build`, `npm test`, `npm run preview`, and PWA offline verification steps.

### B. `docs/DEMO_SCRIPT.md` (Strictly Timed 2:00 Min IITM Format)
Write a beat-by-beat script & screen action checklist for the 2-minute live/recorded demo:
- **`0:00 – 0:20` (Problem & Stakes):** Indian highway crash reality, EV vs CNG fire confusion, why static PDFs fail in 101/1033 gloves.
- **`0:20 – 1:30` (Live Airplane-Mode Demo):**
  - Show Airplane Mode ON + `100% OFFLINE ACTIVE`.
  - Scan/tap `KL-07-EV-2026` (Tata Nexon EV) → tap Front+Right damage → watch backup shutoff promote & cut sequence reroute → trigger `FIRE / HISS / SMOKE` (`USE_LARGE_WATER`, 30m).
  - Switch to `MH-12-CNG-4410` (WagonR S-CNG) or `LOCAL CNG KIT` → trigger `FIRE / HISS / SMOKE` (`DO NOT SPRAY WATER`, 100m blast ring, PRD jet flame, 45° approach) + play Voice Commander.
- **`1:30 – 2:00` (Benchmark, Impact & Bharat NCAP 2.0):**
  - Show 160+ scenario `verify_matrix` 0% hazard-overlap proof, Peel & Peek doctrine, and Bharat NCAP 2.0 (Oct 2027) rollout readiness.

### C. 9-Slide Pitch Deck Checklist (inside `docs/DEMO_SCRIPT.md` or `docs/PITCH_CHECKLIST.md`)
Include a concise 9-slide pitch deck outline (Title, Problem, Gap in Existing Tools, Solution Architecture, Opposite-Water Rule, Crash-Aware Geometry Engine, 160+ Scenario Safety Audit, Field Deployment & Bharat NCAP 2.0, Team & Ask).
