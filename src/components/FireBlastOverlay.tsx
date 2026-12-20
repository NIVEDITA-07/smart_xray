import { Droplets, Flame, Volume2, X } from 'lucide-react';
import type { FireProtocolOutput, VehicleProfile } from '../types/schema';

interface FireBlastOverlayProps {
  vehicle: VehicleProfile;
  fireProtocol: FireProtocolOutput;
  isSpeaking: boolean;
  onDismiss: () => void;
  onRepeatAlert: () => void;
}

function CngDiagram() {
  return (
    <svg
      viewBox="0 0 400 340"
      className="w-full"
      role="img"
      aria-label="100m CNG blast perimeter, PRD jet flame, and 45 degree upwind approach"
    >
      <defs>
        <marker
          id="sxArrowGreen"
          markerWidth="8"
          markerHeight="8"
          refX="5"
          refY="4"
          orient="auto"
        >
          <path d="M0 0L8 4L0 8z" fill="#16A34A" />
        </marker>
      </defs>
      <circle
        cx="200"
        cy="170"
        r="148"
        fill="#DC2626"
        fillOpacity="0.06"
        stroke="#DC2626"
        strokeWidth="3"
        strokeDasharray="10 8"
      />
      <circle
        cx="200"
        cy="170"
        r="148"
        fill="none"
        stroke="#DC2626"
        strokeWidth="3"
        className="sx-ring"
      />
      <text
        x="200"
        y="28"
        textAnchor="middle"
        fontSize="15"
        fontWeight="800"
        fill="#DC2626"
      >
        100 M BLAST PERIMETER
      </text>
      <path d="M200 170 L330 150 L330 190 Z" fill="#EA580C" fillOpacity="0.82" />
      <path d="M200 170 L300 160 L300 180 Z" fill="#FACC15" />
      <text
        x="320"
        y="140"
        textAnchor="middle"
        fontSize="12"
        fontWeight="800"
        fill="#C2410C"
      >
        PRD JET 15–30 FT
      </text>
      <rect x="172" y="156" width="56" height="28" rx="8" fill="#0F172A" />
      <circle cx="200" cy="170" r="6" fill="#DC2626" className="sx-pulse" />
      <line
        x1="75"
        y1="290"
        x2="168"
        y2="196"
        stroke="#16A34A"
        strokeWidth="9"
        strokeLinecap="round"
        markerEnd="url(#sxArrowGreen)"
      />
      <text
        x="95"
        y="255"
        fontSize="13"
        fontWeight="800"
        fill="#15803D"
        transform="rotate(-45 95 255)"
      >
        45° UPWIND APPROACH
      </text>
      <text x="14" y="326" fontSize="12" fontWeight="800" fill="#475569">
        WIND →
      </text>
    </svg>
  );
}

function EvDiagram({ meters }: { meters: number }) {
  return (
    <svg
      viewBox="0 0 400 340"
      className="w-full"
      role="img"
      aria-label="EV thermal runaway continuous water flood and 30m upwind smoke zone"
    >
      <defs>
        <marker
          id="sxArrowBlue"
          markerWidth="8"
          markerHeight="8"
          refX="5"
          refY="4"
          orient="auto"
        >
          <path d="M0 0L8 4L0 8z" fill="#0284C7" />
        </marker>
      </defs>
      <circle
        cx="200"
        cy="170"
        r="148"
        fill="#0284C7"
        fillOpacity="0.08"
        stroke="#0284C7"
        strokeWidth="3"
        strokeDasharray="10 8"
      />
      <circle
        cx="200"
        cy="170"
        r="148"
        fill="none"
        stroke="#0284C7"
        strokeWidth="3"
        className="sx-ring"
      />
      <text
        x="200"
        y="28"
        textAnchor="middle"
        fontSize="15"
        fontWeight="800"
        fill="#0369A1"
      >
        {meters} M HF / CO SMOKE ZONE
      </text>
      <path
        d="M250 170 Q330 90 370 120 Q340 170 370 220 Q330 250 250 170 Z"
        fill="#94A3B8"
        fillOpacity="0.4"
        className="sx-pulse"
      />
      <text
        x="330"
        y="175"
        textAnchor="middle"
        fontSize="12"
        fontWeight="800"
        fill="#334155"
      >
        SMOKE
      </text>
      <rect x="165" y="152" width="70" height="36" rx="10" fill="#0F172A" />
      <rect x="177" y="162" width="46" height="16" rx="4" fill="#EA580C" />
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          d={`M30 ${[90, 150, 250][i]} Q90 ${[100, 160, 240][i]} 158 ${[150, 170, 188][i]}`}
          stroke="#0284C7"
          strokeWidth="8"
          fill="none"
          strokeLinecap="round"
          className="sx-dash"
          markerEnd="url(#sxArrowBlue)"
        />
      ))}
      <text x="14" y="60" fontSize="12" fontWeight="800" fill="#0369A1">
        WATER FLOOD
      </text>
      <rect x="105" y="290" width="190" height="32" rx="8" fill="#0F172A" />
      <text
        x="200"
        y="311"
        textAnchor="middle"
        fontSize="13"
        fontWeight="800"
        fill="#FFFFFF"
      >
        DO NOT BREACH BATTERY PACK
      </text>
      <text x="14" y="326" fontSize="12" fontWeight="800" fill="#475569">
        ← WIND
      </text>
    </svg>
  );
}

export function FireBlastOverlay({
  vehicle,
  fireProtocol,
  isSpeaking,
  onDismiss,
  onRepeatAlert,
}: FireBlastOverlayProps) {
  if (!fireProtocol.active) return null;

  const isNoWater = fireProtocol.waterRule === 'DO_NOT_SPRAY_WATER';
  const isLargeWater = fireProtocol.waterRule === 'USE_LARGE_WATER';
  const bgColor = isNoWater ? '#DC2626' : isLargeWater ? '#0284C7' : '#D97706';

  const badgeText = isNoWater
    ? `EVACUATE ${fireProtocol.evacuationMeters} METERS`
    : `${fireProtocol.evacuationMeters}M UPWIND SMOKE ZONE`;

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-label="Emergency Fire and Leak Protocol"
      className="fixed inset-0 z-50 flex min-h-[100dvh] w-full flex-col text-white"
      style={{ backgroundColor: bgColor }}
    >
      {/* Top Emergency Header */}
      <header className="shrink-0 pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex min-h-16 w-full max-w-xl items-center justify-between gap-2 px-4 py-2">
          <div className="text-[11px] font-extrabold leading-tight tracking-wider">
            OPPOSITE-WATER HAZARD
            <div className="text-sm font-extrabold">{vehicle.name}</div>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            className="flex h-14 shrink-0 items-center gap-1.5 rounded-xl bg-white px-3.5 text-xs font-extrabold shadow-sm active:opacity-90"
            style={{ color: bgColor }}
          >
            <X className="h-4 w-4" />
            EXIT FIRE MODE
          </button>
        </div>
      </header>

      {/* Scrollable Emergency Content */}
      <div className="flex-1 overflow-y-auto px-4 pb-4">
        <div className="mx-auto flex w-full max-w-xl flex-col gap-3">
          <div className="flex items-start gap-3">
            <span className="sx-pulse mt-1 shrink-0">
              {isLargeWater ? (
                <Droplets className="h-9 w-9" />
              ) : (
                <Flame className="h-9 w-9" />
              )}
            </span>
            <h2 className="text-[26px] font-extrabold leading-[1.08] tracking-tight sm:text-[30px]">
              {fireProtocol.headline}
            </h2>
          </div>

          <div
            className="self-start rounded-lg bg-white px-4 py-2 text-sm font-extrabold tracking-wider shadow-sm"
            style={{ color: bgColor }}
          >
            {badgeText}
          </div>

          {/* Tactical Diagram */}
          <div className="rounded-2xl bg-white p-2 shadow-sm">
            {isNoWater ? (
              <CngDiagram />
            ) : (
              <EvDiagram meters={fireProtocol.evacuationMeters} />
            )}
          </div>

          {/* Numbered Doctrine Bullets */}
          {fireProtocol.bullets.map((b, i) => (
            <div
              key={i}
              className="flex min-h-14 items-center gap-3 rounded-xl bg-white/15 px-3.5 py-2.5 ring-1 ring-white/30"
            >
              <span
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-lg font-extrabold"
                style={{ color: bgColor }}
              >
                {i + 1}
              </span>
              <span className="text-[15px] font-extrabold leading-tight">{b}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Sticky Bottom Voice Alert Button */}
      <div className="shrink-0 bg-black/15 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto w-full max-w-xl">
          <button
            type="button"
            onClick={onRepeatAlert}
            className="flex h-16 w-full items-center justify-center gap-2.5 rounded-xl bg-[#0F172A] text-sm font-extrabold text-white shadow-md active:bg-slate-800"
          >
            <span className={isSpeaking ? 'sx-pulse' : ''}>
              <Volume2 className="h-5 w-5" />
            </span>
            REPEAT EMERGENCY VOICE ALERT
          </button>
        </div>
      </div>
    </div>
  );
}
