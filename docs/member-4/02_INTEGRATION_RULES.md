# Member 4 — Integration Rules

You are **Step 4** (final polish) in the merge order (`feat/docs-video` → `main`).

---

## 1. Required Placeholders in `README.md`
Include these exact placeholders in `README.md` so post-merge integration is 100% clean:
1. Under **Section 6 (Results)**:
   ```markdown
   <!-- BENCHMARK_TABLE_PLACEHOLDER -->
   ```
   Paste Member 1's real `npm test` (`benchmarks/verify_matrix.test.ts`) Markdown output table here after merge. **Never fabricate numbers.**
2. Under **Section 7 (Demo and pitch links)**:
   ```markdown
   - **Demo Video (<= 2:00 min):** <!-- DEMO_VIDEO_LINK_PLACEHOLDER -->
   - **Pitch Deck (<= 10 slides, PDF/PPT):** <!-- PITCH_DECK_LINK_PLACEHOLDER -->
   - **Live PWA URL:** <!-- LIVE_URL_PLACEHOLDER -->
   ```
   *(The official Final Checklist explicitly requires: "The README links to the demo video and the pitch deck, where you submit them".)*

---

## 2. Exact Naming Consistency
Always refer to exact filenames, types, and demo plates from the frozen contract:
- Demo plates: `KL-07-EV-2026` (Tata Nexon EV), `MH-12-CNG-4410` (Maruti WagonR S-CNG), `TN-09-ICNG-88` (Tata Punch iCNG), `KA-01-MG-4032` (MG ZS EV), `DL-04-XUV-700` (Mahindra XUV700), `UP-16-RETRO-99` (Aftermarket Retrofit CNG).
- Opposite-Water Rule: `DO_NOT_SPRAY_WATER` (`100m`, PRD 104°C, 15–30 ft jet flame, 45° upwind) vs `USE_LARGE_WATER` (`30m` upwind smoke zone) vs `STANDARD_FOAM` (`20m` Petrol/Boron).
- Peel & Peek: `"PEEL & PEEK BEFORE EVERY CUT"` + `5-10-20 AIRBAG STANDOFF` + `"Officer-in-Charge makes final call"`.
