# Member 4 Build Guide — Docs, Idea Submission, Pitch Deck & Video

**Branch:** `feat/docs-video`  
**Owned Paths:** `README.md`, `docs/**` (DO NOT overwrite `docs/MEMBER_1_GUIDE.md`, `docs/MEMBER_2_GUIDE.md`, `docs/MEMBER_3_GUIDE.md`, `docs/MEMBER_4_GUIDE.md`, or `docs/member-*/`)  
**AI Trigger Prompt:** *"Read GEMINI.md and all files in docs/member-4/, then write README.md, docs/IDEA_SUBMISSION.md, and docs/DEMO_SCRIPT.md."*

---

## 1. Branch Setup & Push Commands
```bash
git checkout feat/docs-video
# Work only on README.md and docs/ (excluding MEMBER_X_GUIDE.md and docs/member-*/ files)
git add README.md docs/IDEA_SUBMISSION.md docs/DEMO_SCRIPT.md
git commit -m "docs: add 8-section README, Card 01 Idea Submission, 2-min demo script, and Novelty-first Pitch Deck"
git push -u origin feat/docs-video
```

---

## 2. Official Hackathon Submission Deliverables (4 Cards)

### A. Card 01 — `docs/IDEA_SUBMISSION.md` (REQUIRED — Export to PDF/Doc/PPT)
Must cover ALL **8 required points**:
1. **Theme:** Theme 3 — Emergency Care that Saves Crash Victims
2. **Problem definition:** Exact problem in 2–3 sentences
3. **Road users and place:** Who gets hurt, where, and when (Indian highways/night crashes, 101/1033 responders)
4. **Proposed solution:** What Smart X-Ray does in brief
5. **Novelty:** What is new compared with today (Opposite-Water Rule, Tap-the-Damage recalculation, India CNG/iCNG/Retrofit, <5s Airplane Mode)
6. **Road safety impact:** Target outcome and how you measure it
7. **Evidence:** Data, sources, or field observation of harm (`5,594` → `10,454` EV crashes PIB, `75L+` CNG)
8. **Feasibility:** Who deploys it (101 Fire & 1033 NHAI) and rough cost (`₹0` hardware)

### B. Card 02 — `README.md` (Required 8 Sections for PoC ZIP)
Your `README.md` MUST cover ALL **8 official sections**:
1. **Theme and problem**
2. **Solution overview** (what it does & who uses it)
3. **How it works** (approach, architecture, Opposite-Water Rule, geometry solver)
4. **Setup and run** (`npm install`, `npm run build`, `npm test`, `npm run preview`, Airplane Mode PWA steps)
5. **Data or components** (6 Indian vehicle JSONs, ISO 17840-1, `₹0` hardware)
6. **Results** (`<!-- BENCHMARK_TABLE_PLACEHOLDER -->` + Honest Failure Modes / where it fails)
7. **Demo and pitch links** (`<!-- DEMO_VIDEO_LINK_PLACEHOLDER -->` & `<!-- PITCH_DECK_LINK_PLACEHOLDER -->`)
8. **Team** (who built what across Members 1–4)

### C. Card 03 — `docs/DEMO_SCRIPT.md` (<= 2:00 Min Screen Recording, NOT Slides)
- **First 20s:** Problem on a real road / scenario
- **Next 70s:** Working software screen recording in **Airplane Mode**
- **Last 30s:** Safety impact, 160+ scenario benchmark, and Bharat NCAP 2.0 (Oct 2027) next steps

### D. Card 04 — Pitch Deck Outline (<= 10 Slides, <= 50 MB PDF/PPT, **MUST Start with Novelty**)
Cover all **8 official topics** in order:
1. **Novelty** *(Start here!)* — What is new and why it matters
2. **The solution** — How it works and who uses it
3. **Current stage** — Working PoC
4. **Road safety impact** — Target outcome and how we measure it
5. **Feasibility and adoption** — Who deploys it, `₹0` cost, pilot
6. **Scalability** — Beyond one road, district, or state (Bharat NCAP 2.0 Oct 2027)
7. **Team** — Who we are and our skills
8. **Roadmap** — Next steps and support needed
