import { useState } from 'react';
import { AlertTriangle, Clock, Maximize2, Wrench } from 'lucide-react';
import type {
  DamageZone,
  ExtricationPlan,
  Orientation,
  Point2D,
  SeatId,
  ToolClass,
} from '../types/schema';

export type DisplayMode = 'traffic_light' | 'iso_17840';

interface XRayCanvasProps {
  plan: ExtricationPlan;
  damagedZones: DamageZone[];
  orientation: Orientation;
  trappedSeat: SeatId;
  toolClass: ToolClass;
  displayMode: DisplayMode;
  onToggleDamageZone: (zone: DamageZone) => void;
  onSelectSeat: (seat: SeatId) => void;
  onChangeDisplayMode: (mode: DisplayMode) => void;
}

const ORIENTATION_SHORT: Record<Orientation, string> = {
  upright: 'UPRIGHT',
  side_left: 'SIDE LEFT',
  side_right: 'SIDE RIGHT',
  inverted: 'ON ROOF',
};

const DAMAGE_ZONE_RECTS: {
  zone: DamageZone;
  x: number;
  y: number;
  w: number;
  h: number;
}[] = [
  { zone: 'front', x: 100, y: 110, w: 175, h: 280 },
  { zone: 'rear', x: 725, y: 110, w: 175, h: 280 },
  { zone: 'left', x: 275, y: 110, w: 450, h: 48 },
  { zone: 'right', x: 275, y: 342, w: 450, h: 48 },
  { zone: 'roof', x: 275, y: 158, w: 450, h: 184 },
];

// Exact GEMINI.md RHD India coordinates (Left/Pass y: 70..220, Right/Driver y: 280..430)
const SEATS: { id: SeatId; x: number; y: number; label: string }[] = [
  { id: 'front_pass', x: 400, y: 192, label: 'FL' },
  { id: 'driver_rhd', x: 400, y: 308, label: 'DRIVER' },
  { id: 'rear_left', x: 590, y: 192, label: 'RL' },
  { id: 'rear_right', x: 590, y: 308, label: 'RR' },
];

const ISO_LEGEND = [
  { label: 'HV', color: '#FFA500' },
  { label: '12V', color: '#EAB308' },
  { label: 'CNG', color: '#00B050' },
  { label: 'Airbag', color: '#FF0000' },
  { label: 'Pretens.', color: '#982B8F' },
  { label: 'Boron', color: '#008080' },
  { label: 'Petrol', color: '#8B0000' },
];

function toPointsAttr(points: Point2D[]): string {
  return points.map((p) => `${p.x},${p.y}`).join(' ');
}

function getPolygonCenter(points: Point2D[]): Point2D {
  if (points.length === 0) return { x: 500, y: 250 };
  const sum = points.reduce(
    (acc, p) => ({ x: acc.x + p.x, y: acc.y + p.y }),
    { x: 0, y: 0 }
  );
  return { x: sum.x / points.length, y: sum.y / points.length };
}

export function XRayCanvas({
  plan,
  damagedZones,
  orientation,
  trappedSeat,
  toolClass,
  displayMode,
  onToggleDamageZone,
  onSelectSeat,
  onChangeDisplayMode,
}: XRayCanvasProps) {
  const [expanded, setExpanded] = useState(false);

  const {
    effectiveHazards,
    activeShutoff,
    shutoffBlockedWarning,
    selectedManeuver,
    orderedCuts,
    boronToolWarning,
  } = plan;

  const isFlipped = orientation !== 'upright';
  const cutColor = displayMode === 'iso_17840' ? '#0F172A' : '#16A34A';

  return (
    <div className="flex flex-col gap-3">
      {/* Orientation Status + Mode Toggle Row */}
      <div className="flex gap-2">
        <div className="flex min-h-[64px] shrink-0 items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-3 text-xs font-extrabold text-[#0F172A]">
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              isFlipped ? 'bg-[#DC2626]' : 'bg-[#16A34A]'
            }`}
          />
          {ORIENTATION_SHORT[orientation]}
        </div>

        <div className="flex min-h-[64px] flex-1 rounded-xl border border-[#E2E8F0] bg-white p-1">
          <button
            type="button"
            onClick={() => onChangeDisplayMode('traffic_light')}
            className={`min-h-[56px] flex-1 rounded-lg px-1 text-[11px] font-extrabold transition-colors ${
              displayMode === 'traffic_light'
                ? 'bg-[#0F172A] text-white'
                : 'text-slate-600'
            }`}
          >
            TRAFFIC LIGHT
          </button>
          <button
            type="button"
            onClick={() => onChangeDisplayMode('iso_17840')}
            className={`min-h-[56px] flex-1 rounded-lg px-1 text-[11px] font-extrabold transition-colors ${
              displayMode === 'iso_17840'
                ? 'bg-[#0F172A] text-white'
                : 'text-slate-600'
            }`}
          >
            ISO 17840
          </button>
        </div>
      </div>

      {/* Backup Shutoff Warning */}
      {shutoffBlockedWarning && (
        <div className="flex min-h-14 items-center gap-2.5 rounded-xl border border-[#F59E0B] bg-[#FEF3C7] px-3 py-2.5 text-xs font-extrabold text-[#92400E]">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <span>{shutoffBlockedWarning}</span>
        </div>
      )}

      {/* Boron Steel Tool Warning */}
      {boronToolWarning && (
        <div className="flex min-h-14 items-center gap-2.5 rounded-xl border border-teal-500 bg-teal-50 px-3 py-2.5 text-xs font-extrabold text-teal-900">
          <Wrench className="h-5 w-5 shrink-0" />
          <span>{boronToolWarning}</span>
        </div>
      )}

      {/* Interactive Blueprint Card */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-sm">
        <div className="mb-2 flex items-center justify-between text-[11px] font-extrabold tracking-widest text-slate-500">
          <span>TOP-DOWN • RHD • FRONT ◀</span>
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            aria-label={expanded ? 'Fit blueprint to width' : 'Expand blueprint'}
            className="-my-2 -mr-2 grid h-14 w-14 place-items-center text-[#0F172A] active:opacity-60"
          >
            <Maximize2 className="h-5 w-5" />
          </button>
        </div>

        <div className={expanded ? 'overflow-x-auto rounded-xl' : ''}>
          <div style={{ width: expanded ? 760 : '100%' }}>
            <svg
              viewBox="0 0 1000 500"
              className="w-full select-none rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]"
              style={{
                aspectRatio: '1000 / 500',
                transform: orientation === 'inverted' ? 'rotate(180deg)' : undefined,
              }}
              role="img"
              aria-label={`${plan.vehicle.name} top-down extrication X-ray`}
            >
              <defs>
                <pattern
                  id="sxHatch"
                  width="22"
                  height="22"
                  patternUnits="userSpaceOnUse"
                  patternTransform="rotate(45)"
                >
                  <rect width="9" height="22" fill="#DC2626" opacity="0.55" />
                </pattern>
                <pattern
                  id="sxGrid"
                  width="50"
                  height="50"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M50 0H0V50"
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="1.5"
                  />
                </pattern>
              </defs>

              <rect width="1000" height="500" fill="url(#sxGrid)" />

              {/* Side labels */}
              <text
                x="500"
                y="34"
                textAnchor="middle"
                fontSize="16"
                fontWeight="800"
                fill="#94A3B8"
              >
                LEFT (PASSENGER)
              </text>
              <text
                x="500"
                y="482"
                textAnchor="middle"
                fontSize="16"
                fontWeight="800"
                fill="#94A3B8"
              >
                RIGHT (DRIVER • RHD)
              </text>

              {/* Car Body Outline (Facing LEFT) */}
              <path
                d="M100 200 Q100 110 190 110 H810 Q900 110 900 200 V300 Q900 390 810 390 H190 Q100 390 100 300 Z"
                fill="#FFFFFF"
                stroke="#0F172A"
                strokeWidth="5"
              />
              <rect
                x="275"
                y="158"
                width="450"
                height="184"
                rx="24"
                fill="none"
                stroke="#94A3B8"
                strokeWidth="3"
              />

              {/* Wheels */}
              {[
                [200, 100],
                [200, 400],
                [790, 100],
                [790, 400],
              ].map(([wx, wy], i) => (
                <rect
                  key={i}
                  x={wx - 45}
                  y={wy - 14}
                  width="90"
                  height="28"
                  rx="8"
                  fill="#0F172A"
                />
              ))}

              {/* Interactive Crushed Damage Zones */}
              {DAMAGE_ZONE_RECTS.map((dz) => {
                const isCrushed = damagedZones.includes(dz.zone);
                return (
                  <rect
                    key={dz.zone}
                    x={dz.x}
                    y={dz.y}
                    width={dz.w}
                    height={dz.h}
                    onClick={() => onToggleDamageZone(dz.zone)}
                    className="cursor-pointer"
                    fill={isCrushed ? 'url(#sxHatch)' : 'transparent'}
                    stroke={isCrushed ? '#DC2626' : 'transparent'}
                    strokeWidth="4"
                  />
                );
              })}

              {/* Hazard Polygons from Schema */}
              {(() => {
                const placedCenters: { x: number; y: number }[] = [];
                const SHORT_LABELS: Record<string, string> = {
                  hv_battery: 'HV PACK',
                  hv_cable: 'HV CABLE',
                  lv_battery: '12V',
                  cng_tank: 'CNG TANK',
                  cng_line: 'CNG LINE',
                  petrol_tank: 'FUEL',
                  airbag_inflator: 'AIRBAG',
                  pretensioner: 'PRE-T',
                  boron_steel: 'BORON',
                };
                return effectiveHazards.map((hazard) => {
                  const isTraffic = displayMode === 'traffic_light';
                  const fill = isTraffic ? '#DC2626' : hazard.isoColor;
                  const center = getPolygonCenter(hazard.points);
                  const xs = hazard.points.map((p) => p.x);
                  const ys = hazard.points.map((p) => p.y);
                  const bw = Math.max(...xs) - Math.min(...xs);
                  const bh = Math.max(...ys) - Math.min(...ys);
                  const shortText = SHORT_LABELS[hazard.type] ?? '';
                  const collides = placedCenters.some(
                    (c) => Math.abs(c.x - center.x) < 90 && Math.abs(c.y - center.y) < 24
                  );
                  const showLabel = bw >= 48 && bh >= 16 && shortText.length > 0 && !collides;
                  if (showLabel) placedCenters.push(center);
                  const labelSize = Math.max(10, Math.min(15, bh * 0.62, (bw / Math.max(shortText.length, 1)) * 1.35));
                  return (
                    <g key={hazard.id} pointerEvents="none">
                      <polygon
                        points={toPointsAttr(hazard.points)}
                        fill={fill}
                        fillOpacity={isTraffic ? 0.82 : 0.72}
                        stroke={isTraffic ? '#991B1B' : '#0F172A'}
                        strokeWidth="3"
                      />
                      {showLabel && (
                        <text
                          x={center.x}
                          y={center.y + labelSize * 0.36}
                          textAnchor="middle"
                          fontSize={labelSize}
                          fontWeight="800"
                          fill="#FFFFFF"
                          style={{
                            paintOrder: 'stroke',
                            stroke: '#0F172A',
                            strokeWidth: '2.5px',
                          }}
                        >
                          {shortText}
                        </text>
                      )}
                    </g>
                  );
                });
              })()}

              {/* Interactive Seat Icons */}
              {SEATS.map((seat) => {
                const isTrapped = trappedSeat === seat.id;
                return (
                  <g
                    key={seat.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectSeat(seat.id);
                    }}
                    className="cursor-pointer"
                  >
                    {isTrapped && (
                      <circle
                        cx={seat.x}
                        cy={seat.y}
                        r="44"
                        fill="none"
                        stroke="#0F172A"
                        strokeWidth="4"
                        className="sx-ring"
                      />
                    )}
                    <rect
                      x={seat.x - 32}
                      y={seat.y - 32}
                      width="64"
                      height="64"
                      rx="14"
                      fill={isTrapped ? '#0F172A' : '#E2E8F0'}
                      stroke="#64748B"
                      strokeWidth="3"
                    />
                    <circle
                      cx={seat.x}
                      cy={seat.y}
                      r="13"
                      fill={isTrapped ? '#FFFFFF' : '#94A3B8'}
                    />
                    {isTrapped ? (
                      <g
                        transform={
                          orientation === 'inverted'
                            ? `rotate(180 ${seat.x} ${seat.y + 47})`
                            : undefined
                        }
                      >
                        <rect
                          x={seat.x - 56}
                          y={seat.y + 34}
                          width="112"
                          height="26"
                          rx="6"
                          fill="#0F172A"
                        />
                        <text
                          x={seat.x}
                          y={seat.y + 52}
                          textAnchor="middle"
                          fontSize="14"
                          fontWeight="800"
                          fill="#FFFFFF"
                        >
                          TRAPPED
                        </text>
                      </g>
                    ) : (
                      <text
                        x={seat.x}
                        y={seat.y + 52}
                        textAnchor="middle"
                        fontSize="14"
                        fontWeight="800"
                        fill="#475569"
                        transform={
                          orientation === 'inverted'
                            ? `rotate(180 ${seat.x} ${seat.y + 47})`
                            : undefined
                        }
                      >
                        {seat.label}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Animated Cut Lines (1 -> 2 -> 3) */}
              {orderedCuts.map((cut, i) => {
                const midX = (cut.start.x + cut.end.x) / 2;
                const midY = (cut.start.y + cut.end.y) / 2;
                return (
                  <g key={cut.id} pointerEvents="none">
                    <line
                      x1={cut.start.x}
                      y1={cut.start.y}
                      x2={cut.end.x}
                      y2={cut.end.y}
                      stroke="#FFFFFF"
                      strokeWidth="16"
                      strokeLinecap="round"
                    />
                    <line
                      x1={cut.start.x}
                      y1={cut.start.y}
                      x2={cut.end.x}
                      y2={cut.end.y}
                      stroke={cutColor}
                      strokeWidth="10"
                      strokeLinecap="round"
                      className="sx-dash"
                    />
                    <circle
                      cx={midX}
                      cy={midY}
                      r="26"
                      fill={cutColor}
                      stroke="#FFFFFF"
                      strokeWidth="4"
                    />
                    <text
                      x={midX}
                      y={midY + 10}
                      textAnchor="middle"
                      fontSize="30"
                      fontWeight="800"
                      fill="#FFFFFF"
                      transform={
                        orientation === 'inverted'
                          ? `rotate(180 ${midX} ${midY})`
                          : undefined
                      }
                    >
                      {i + 1}
                    </text>
                  </g>
                );
              })}

              {/* Flashing Yellow Active Shutoff Crosshair */}
              {activeShutoff && (
                <g pointerEvents="none">
                  <circle
                    cx={activeShutoff.position.x}
                    cy={activeShutoff.position.y}
                    r="36"
                    fill="#FACC15"
                    opacity="0.45"
                    className="sx-pulse"
                  />
                  <circle
                    cx={activeShutoff.position.x}
                    cy={activeShutoff.position.y}
                    r="20"
                    fill="none"
                    stroke="#0F172A"
                    strokeWidth="5"
                  />
                  <path
                    d={`M${activeShutoff.position.x - 36} ${activeShutoff.position.y} H${activeShutoff.position.x + 36} M${activeShutoff.position.x} ${activeShutoff.position.y - 36} V${activeShutoff.position.y + 36}`}
                    stroke="#0F172A"
                    strokeWidth="4.5"
                  />
                  <g
                    className="sx-pulse"
                    transform={
                      orientation === 'inverted'
                        ? `rotate(180 ${Math.max(150, Math.min(850, activeShutoff.position.x))} ${Math.min(464, activeShutoff.position.y + 49)})`
                        : undefined
                    }
                  >
                    <rect
                      x={Math.max(16, Math.min(716, activeShutoff.position.x - 134))}
                      y={Math.min(445, activeShutoff.position.y + 30)}
                      width="268"
                      height="38"
                      rx="8"
                      fill="#FACC15"
                      stroke="#0F172A"
                      strokeWidth="3"
                    />
                    <text
                      x={Math.max(150, Math.min(850, activeShutoff.position.x))}
                      y={Math.min(470, activeShutoff.position.y + 55)}
                      textAnchor="middle"
                      fontSize="15"
                      fontWeight="800"
                      fill="#0F172A"
                    >
                      P{activeShutoff.priority}: {activeShutoff.label.length > 22 ? `${activeShutoff.label.slice(0, 21)}…` : activeShutoff.label}
                    </text>
                  </g>
                </g>
              )}
            </svg>
          </div>
          {expanded && (
            <button
              type="button"
              onClick={() => setExpanded(false)}
              className="mt-2 h-14 w-full rounded-xl bg-slate-100 text-xs font-extrabold text-[#0F172A]"
            >
              FIT TO WIDTH
            </button>
          )}
        </div>

        {/* 5-Column Crushed Zone Chips */}
        <div className="mt-3 grid grid-cols-5 gap-1.5">
          {(['front', 'rear', 'left', 'right', 'roof'] as DamageZone[]).map((z) => {
            const active = damagedZones.includes(z);
            return (
              <button
                key={z}
                type="button"
                onClick={() => onToggleDamageZone(z)}
                aria-pressed={active}
                className={`h-14 rounded-lg border-2 text-[10px] font-extrabold transition-colors ${
                  active
                    ? 'border-[#DC2626] bg-[#DC2626]/10 text-[#DC2626]'
                    : 'border-[#E2E8F0] bg-white text-[#0F172A]'
                }`}
              >
                {z.toUpperCase()}
              </button>
            );
          })}
        </div>

        {/* ISO 17840 Compact Legend */}
        {displayMode === 'iso_17840' && (
          <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
            {ISO_LEGEND.map((item) => (
              <span
                key={item.label}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1 text-[10px] font-extrabold text-slate-700"
              >
                <span
                  className="h-2.5 w-2.5 rounded-sm"
                  style={{ backgroundColor: item.color }}
                />
                {item.label}
              </span>
            ))}
          </div>
        )}
      </section>

      {/* STEP 1: Active Shutoff Card */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-extrabold tracking-widest text-slate-500">
            STEP 1 • ACTIVE SHUTOFF
          </span>
          <span className="rounded-md bg-[#DC2626] px-2.5 py-1 text-[11px] font-extrabold tracking-widest text-white">
            {activeShutoff ? `PRIORITY ${activeShutoff.priority}` : 'BLOCKED'}
          </span>
        </div>

        {activeShutoff ? (
          <>
            <div className="mt-3 text-xl font-extrabold leading-snug text-[#0F172A]">
              {activeShutoff.actionShort}
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-sm font-extrabold text-[#B45309]">
              <Clock className="h-4 w-4" />
              WAIT{' '}
              {activeShutoff.waitSeconds >= 60
                ? `${Math.ceil(activeShutoff.waitSeconds / 60)} MIN`
                : `${activeShutoff.waitSeconds} SEC`}
            </div>
          </>
        ) : (
          <div className="mt-3 text-base font-extrabold text-[#DC2626]">
            All mapped shutoffs blocked — assume HV / CNG LIVE.
          </div>
        )}
      </section>

      {/* STEP 2: Safe Cut Sequence Card */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-extrabold tracking-widest text-slate-500">
            STEP 2 • SAFE CUT SEQUENCE
          </span>
          {selectedManeuver && (
            <span className="text-[11px] font-extrabold text-[#15803D]">
              {selectedManeuver.name}
            </span>
          )}
        </div>

        {orderedCuts.length > 0 ? (
          <div className="mt-3 flex flex-col gap-2">
            {orderedCuts.map((cut, i) => (
              <div
                key={cut.id}
                className="flex min-h-14 items-center gap-3 rounded-xl border border-[#E2E8F0] px-3 py-2"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#16A34A] text-sm font-extrabold text-white">
                  {i + 1}
                </span>
                <span className="flex-1 text-sm font-extrabold text-[#0F172A]">
                  {cut.pillarName}
                </span>
                <span
                  className="rounded-md px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-widest text-white"
                  style={{
                    backgroundColor:
                      cut.steelGrade === 'boron' ? '#DC2626' : '#475569',
                  }}
                >
                  {cut.steelGrade.replace('_', ' ')}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm font-extrabold text-amber-900">
            Primary cut paths blocked — use conservative Peel &amp; Peek manual entry.
          </div>
        )}

        {displayMode === 'iso_17840' && (
          <div className="mt-2.5 text-[11px] font-bold text-slate-500">
            ISO 17840 •{' '}
            {toolClass === 'basic_cutter' ? 'BASIC CUTTER' : 'HEAVY HYDRAULIC'}
          </div>
        )}
      </section>
    </div>
  );
}
