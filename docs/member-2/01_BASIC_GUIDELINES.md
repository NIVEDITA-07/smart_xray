# Member 2 — Basic Guidelines (UI, SVG, Voice & PWA)

**Role:** GPU #2 — OLED High-Contrast UI, Interactive 1000×500 RHD SVG, Offline Voice Commander & PWA Precaching  
**Branch:** `feat/ui-audio-pwa`

---

## 1. Setup & Branch Hygiene
```bash
git clone https://github.com/NIVEDITA-07/smart_xray.git
cd smart_xray
git checkout feat/ui-audio-pwa
npm install
```
Always verify your branch before coding:
```bash
git branch --show-current
```

---

## 2. Strict File Ownership
### You OWN (Create & Edit freely):
- `src/components/**` (including temporary `src/components/_devStub.ts`)
- `src/audio/voiceCommander.ts`
- `src/App.tsx`
- `src/index.css`
- `vite.config.ts`
- `index.html`

### You MUST NEVER Edit (Frozen or Owned by Others):
- `src/types/schema.ts` (Frozen contract)
- `package.json`, `tsconfig*.json`, `tailwind.config.js`
- `src/engine/**`, `src/vision/**`, `benchmarks/**` (Member 1)
- `src/data/**`, `public/qr-test/**` (Member 3)
- `README.md`, `docs/**` (Member 4 / Shared Docs)

---

## 3. UI & Accessibility Standards (Professional Minimal White Mode)
- **Minimal Classy White Mode:** `#F8FAFC` canvas with crisp `#FFFFFF` cards, subtle `#E2E8F0` borders, and high-contrast `#0F172A` typography — designed for maximum legibility in daylight and highway floodlights.
- **Glove-Ready Touch Targets:** Every clickable button, chip, and damage zone MUST be `>= 56px` height/size (`min-h-[56px]`).
- **Zero-Reading Visuals:** Rely on color, icons (`lucide-react`), numbered cut badges (`1 → 2 → 3`), and voice prompts — never long paragraphs.
- **Verification before commit:**
  ```bash
  npx tsc --noEmit && npm run build
  ```
