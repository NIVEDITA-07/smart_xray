import { useEffect, useState } from 'react';

interface AnimatedSplashScreenProps {
  onComplete: () => void;
}

const BOOT_STEPS = [
  'BOOTING OFFLINE GEOMETRY KERNEL...',
  'INDEXING 263 INDIAN VEHICLE BLUEPRINTS...',
  'CALIBRATING 8PX SAFE-CUT SOLVER...',
  'OPPOSITE-WATER FIRE ENGINE READY',
];

export function AnimatedSplashScreen({ onComplete }: AnimatedSplashScreenProps) {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const start = performance.now();
    const durationMs = 2100;
    let rafId = 0;

    const tick = (now: number) => {
      const pct = Math.min(100, ((now - start) / durationMs) * 100);
      setProgress(pct);
      if (pct < 100) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setExiting(true);
        window.setTimeout(onComplete, 320);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [onComplete]);

  const stepIndex = Math.min(
    BOOT_STEPS.length - 1,
    Math.floor((progress / 100) * BOOT_STEPS.length)
  );

  return (
    <div
      role="status"
      aria-label="Loading Smart X-Ray"
      onClick={() => {
        setExiting(true);
        window.setTimeout(onComplete, 180);
      }}
      className={`fixed inset-0 z-[100] flex min-h-[100dvh] w-full flex-col items-center justify-between overflow-hidden bg-[#0F172A] px-6 py-10 text-white transition-opacity duration-300 ${
        exiting ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Subtle Animated Blueprint Grid Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, #38BDF8 1px, transparent 1px), linear-gradient(to bottom, #38BDF8 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />

      {/* Top Tactical Badge */}
      <div className="relative z-10 flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-4 py-1.5 text-[11px] font-extrabold tracking-[0.16em] text-sky-300">
        <span className="sx-pulse h-2 w-2 rounded-full bg-emerald-400" />
        ISO 17840-1 • 100% OFFLINE RESCUE COCKPIT
      </div>

      {/* Center Animated X-Ray Vehicle Scanner */}
      <div className="relative z-10 flex w-full max-w-sm flex-col items-center">
        {/* Expanding Radar Pulse Rings */}
        <div className="relative flex w-full items-center justify-center py-6">
          <div
            aria-hidden="true"
            className="sx-radar-ring pointer-events-none absolute h-52 w-52 rounded-full border border-sky-400/30"
          />
          <div
            aria-hidden="true"
            className="sx-radar-ring-delayed pointer-events-none absolute h-52 w-52 rounded-full border border-sky-400/20"
          />

          <svg
            viewBox="0 0 360 180"
            className="relative z-10 w-full max-w-[320px] drop-shadow-[0_0_24px_rgba(56,189,248,0.28)]"
            role="img"
            aria-label="Animated Smart X-Ray Vehicle Scan"
          >
            <defs>
              <linearGradient id="splashBeam" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#38BDF8" stopOpacity="0" />
                <stop offset="50%" stopColor="#38BDF8" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="splashHv" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FB923C" />
                <stop offset="100%" stopColor="#EA580C" />
              </linearGradient>
            </defs>

            {/* Corner Reticle Brackets */}
            <path
              d="M14 38 V14 H38 M322 14 H346 V38 M14 142 V166 H38 M322 166 H346 V142"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="3.5"
              strokeLinecap="round"
              opacity="0.75"
            />

            {/* Top-Down Car Chassis Wireframe */}
            <path
              d="M36 62 C36 38 64 26 102 26 H258 C296 26 324 38 324 62 V118 C324 142 296 154 258 154 H102 C64 154 36 142 36 118 Z"
              fill="#0B1220"
              stroke="#F8FAFC"
              strokeWidth="4.5"
            />

            {/* Cabin Windscreens */}
            <path
              d="M96 32 L116 48 H238 L260 32 M96 148 L116 132 H238 L260 148"
              fill="none"
              stroke="#64748B"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            {/* Pulsing Internal ISO 17840 Hazards */}
            <rect
              x="114"
              y="56"
              width="106"
              height="68"
              rx="10"
              fill="url(#splashHv)"
              className="sx-pulse"
            />
            <path
              d="M172 68 L154 92 H168 L161 112 L180 86 H166 Z"
              fill="#FFFFFF"
            />

            {/* Twin Hidden CNG Cylinders */}
            <rect
              x="246"
              y="48"
              width="48"
              height="34"
              rx="8"
              fill="#22C55E"
              className="sx-pulse"
            />
            <rect
              x="246"
              y="98"
              width="48"
              height="34"
              rx="8"
              fill="#22C55E"
              className="sx-pulse"
            />

            {/* Boron B-Pillar Cut Markers */}
            <line
              x1="176"
              y1="22"
              x2="176"
              y2="40"
              stroke="#14B8A6"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <line
              x1="176"
              y1="140"
              x2="176"
              y2="158"
              stroke="#14B8A6"
              strokeWidth="6"
              strokeLinecap="round"
            />

            {/* Primary 12V Shutoff Crosshair */}
            <circle cx="68" cy="68" r="9" fill="#FACC15" />
            <circle
              cx="68"
              cy="68"
              r="16"
              fill="none"
              stroke="#FACC15"
              strokeWidth="2"
              className="sx-ring"
            />

            {/* Animated Sweeping X-Ray Laser Beam */}
            <g className="sx-xray-sweep">
              <rect x="20" y="10" width="44" height="160" fill="url(#splashBeam)" />
              <line
                x1="42"
                y1="10"
                x2="42"
                y2="170"
                stroke="#7DD3FC"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </g>
          </svg>
        </div>

        {/* Brand Lockup */}
        <h1 className="mt-2 text-3xl font-black tracking-[0.14em] text-white">
          SMART <span className="text-sky-400">X-RAY</span>
        </h1>
        <p className="mt-1.5 text-center text-xs font-bold tracking-wider text-slate-400">
          CRASH-AWARE EXTRICATION &amp; OPPOSITE-WATER COMMAND
        </p>
      </div>

      {/* Bottom Animated Boot Telemetry Bar */}
      <div className="relative z-10 w-full max-w-sm">
        <div className="mb-2 flex items-center justify-between text-[11px] font-extrabold tracking-wider text-sky-300">
          <span className="truncate pr-2">{BOOT_STEPS[stepIndex]}</span>
          <span className="tabular-nums">{Math.round(progress)}%</span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800 ring-1 ring-slate-700">
          <div
            className="h-full rounded-full bg-gradient-to-r from-sky-400 via-emerald-400 to-amber-400 transition-[width] duration-75"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="mt-3 text-center text-[10px] font-bold tracking-widest text-slate-500 uppercase">
          Tap anywhere to skip • IIT Madras CoERS 2027
        </div>
      </div>
    </div>
  );
}
