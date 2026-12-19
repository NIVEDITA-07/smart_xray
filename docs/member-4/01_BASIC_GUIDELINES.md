# Member 4 — Basic Guidelines (Docs, Pitch Deck & Video)

**Role:** Judge-Winning `README.md`, 2:00-Minute IITM Demo Script & 9-Slide Pitch Deck Checklist  
**Branch:** `feat/docs-video`

---

## 1. Setup & Branch Hygiene
```bash
git clone https://github.com/NIVEDITA-07/smart_xray.git
cd smart_xray
git checkout feat/docs-video
git branch --show-current
```
> **Note:** No `npm install` or build step is required on `feat/docs-video`.

---

## 2. Strict File Ownership
### You OWN (Create & Edit freely):
- `README.md` (at repository root)
- `docs/DEMO_SCRIPT.md`
- `docs/PITCH_DECK.md` (optional if you separate the 9-slide pitch deck checklist)

### You MUST NEVER Edit (Frozen or Owned by Others):
- `docs/A_TO_Z_PROJECT_GUIDE.md`, `docs/INTEGRATION_GUIDE.md`
- `docs/MEMBER_1_GUIDE.md`, `docs/MEMBER_2_GUIDE.md`, `docs/MEMBER_3_GUIDE.md`, `docs/MEMBER_4_GUIDE.md`
- `docs/member-1/**`, `docs/member-2/**`, `docs/member-3/**`, `docs/member-4/**`
- Any file under `src/`, `benchmarks/`, `public/`, `package.json`, `GEMINI.md`, `AGENTS.md`
