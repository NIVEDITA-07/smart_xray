import { useMemo, useState } from 'react';
import {
  Check,
  CheckSquare,
  ClipboardCopy,
  Printer,
  Square,
  Stethoscope,
  X,
} from 'lucide-react';
import type {
  DamageZone,
  ExtricationPlan,
  Orientation,
  SeatId,
} from '../types/schema';
import type { VehicleConfidenceInfo } from '../data/vehicles';
import { triggerHaptic } from '../audio/hapticFeedback';

interface Handoff108ModalProps {
  isOpen: boolean;
  plan: ExtricationPlan;
  confidence: VehicleConfidenceInfo;
  damagedZones: DamageZone[];
  orientation: Orientation;
  trappedSeat: SeatId;
  readyInSeconds: number;
  localCngRetrofitToggle: boolean;
  onClose: () => void;
}

const SEAT_LABELS: Record<SeatId, string> = {
  driver_rhd: 'Driver (Right Front)',
  front_pass: 'Front Passenger (Left)',
  rear_left: 'Rear Left',
  rear_right: 'Rear Right',
};

const ORIENTATION_LABELS: Record<Orientation, string> = {
  upright: 'Upright',
  side_left: 'Rolled on Left Side',
  side_right: 'Rolled on Right Side',
  inverted: 'Inverted (On Roof)',
};

export function Handoff108Modal({
  isOpen,
  plan,
  confidence,
  damagedZones,
  orientation,
  trappedSeat,
  readyInSeconds,
  localCngRetrofitToggle,
  onClose,
}: Handoff108ModalProps) {
  const [checks, setChecks] = useState({
    stabilized: true,
    shutoffDone: false,
    peelPeekDone: false,
    victimExtracted: false,
  });
  const [copied, setCopied] = useState(false);

  const handoffText = useMemo(() => {
    const fuelHazard =
      plan.fireProtocol.waterRule === 'DO_NOT_SPRAY_WATER' ||
      localCngRetrofitToggle ||
      plan.vehicle.fuelType === 'CNG_FACTORY' ||
      plan.vehicle.fuelType === 'CNG_TWIN' ||
      plan.vehicle.fuelType === 'RETROFIT_FALLBACK'
        ? 'CNG / DO NOT SPRAY WATER ON CYLINDER (100M)'
        : plan.vehicle.fuelType === 'EV' || plan.vehicle.fuelType === 'HYBRID'
          ? 'EV / HV BATTERY (CONTINUOUS WATER / 30M HF SMOKE)'
          : 'PETROL / BORON SUV (AFFF FOAM / 20M)';

    const cutsText =
      plan.orderedCuts.length > 0
        ? plan.orderedCuts.map((c, i) => `${i + 1}. ${c.pillarName}`).join(', ')
        : 'Manual Peel & Spread (No Hydraulic Cuts)';

    return [
      'SMART X-RAY — 108 AMBULANCE TRAUMA HANDOFF',
      `Vehicle: ${plan.vehicle.name} (${plan.vehicle.fuelType}) [${confidence.shortLabel}]`,
      `Hazard Regime: ${fuelHazard}`,
      `Fire / Leak Active: ${plan.fireProtocol.active ? 'YES — EMERGENCY' : 'NO'}`,
      `Orientation: ${ORIENTATION_LABELS[orientation]}`,
      `Crushed Zones: ${damagedZones.length > 0 ? damagedZones.map((z) => z.toUpperCase()).join(', ') : 'NONE'}`,
      `Trapped Seat: ${SEAT_LABELS[trappedSeat]}`,
      `Plan Ready Time: ${readyInSeconds.toFixed(1)}s (Offline)`,
      `Shutoff: ${plan.activeShutoff ? plan.activeShutoff.label : 'ALL BLOCKED — TREATED AS LIVE'}`,
      `Extrication Path: ${plan.selectedManeuver ? plan.selectedManeuver.name : 'Conservative Fallback'} (${cutsText})`,
      `Checklist: Stabilized=${checks.stabilized ? 'YES' : 'NO'} | Shutoff=${checks.shutoffDone ? 'YES' : 'NO'} | Peel&Peek=${checks.peelPeekDone ? 'YES' : 'NO'} | Extracted=${checks.victimExtracted ? 'YES' : 'NO'}`,
    ].join('\n');
  }, [
    plan,
    confidence,
    damagedZones,
    orientation,
    trappedSeat,
    readyInSeconds,
    localCngRetrofitToggle,
    checks,
  ]);

  if (!isOpen) return null;

  const toggleCheck = (key: keyof typeof checks) => {
    triggerHaptic(30);
    setChecks((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleCopy = async () => {
    triggerHaptic(40);
    try {
      await navigator.clipboard.writeText(handoffText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const completedCount = Object.values(checks).filter(Boolean).length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Golden-Hour Extrication Checklist and 108 Paramedic Handoff"
      className="no-print fixed inset-0 z-50 flex min-h-[100dvh] w-full flex-col bg-[#F8FAFC] text-[#0F172A]"
    >
      {/* Sticky Header */}
      <header className="shrink-0 border-b border-[#E2E8F0] bg-white pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-16 w-full max-w-xl items-center justify-between gap-2 px-4">
          <div className="flex items-center gap-2">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#0F172A] text-white">
              <Stethoscope className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-sm font-extrabold leading-tight">
                HANDOFF TO 108 AMBULANCE
              </h2>
              <div className="text-[11px] font-bold text-slate-500">
                Golden-Hour Checklist ({completedCount}/4 done)
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close 108 Handoff"
            className="grid h-14 w-14 place-items-center rounded-xl border border-[#E2E8F0] bg-white text-[#0F172A] active:bg-slate-100"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
      </header>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="mx-auto flex w-full max-w-xl flex-col gap-3">
          {/* Interactive Golden-Hour Checklist */}
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-3.5 shadow-sm">
            <div className="mb-2 text-[11px] font-extrabold tracking-wider text-slate-500 uppercase">
              Golden-Hour Extrication Checklist
            </div>
            <div className="flex flex-col gap-2">
              {(
                [
                  [
                    'stabilized',
                    '1. Vehicle Stabilized (Chocks / Cribbing)',
                    `Orientation: ${ORIENTATION_LABELS[orientation]}`,
                  ],
                  [
                    'shutoffDone',
                    '2. Power / Fuel Shutoff Verified',
                    plan.activeShutoff
                      ? plan.activeShutoff.actionShort
                      : 'All shutoffs blocked — treated as LIVE',
                  ],
                  [
                    'peelPeekDone',
                    '3. Peel & Peek Trim Check Completed',
                    'Checked for undeployed inflators & pretensioners',
                  ],
                  [
                    'victimExtracted',
                    '4. Victim Extricated & C-Spine Ready',
                    `Trapped seat: ${SEAT_LABELS[trappedSeat]}`,
                  ],
                ] as const
              ).map(([key, title, subtitle]) => {
                const checked = checks[key];
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => toggleCheck(key)}
                    aria-pressed={checked}
                    className={`flex min-h-[60px] w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                      checked
                        ? 'border-[#16A34A] bg-[#DCFCE7]/60'
                        : 'border-[#E2E8F0] bg-[#F8FAFC]'
                    }`}
                  >
                    {checked ? (
                      <CheckSquare className="h-6 w-6 shrink-0 text-[#16A34A]" />
                    ) : (
                      <Square className="h-6 w-6 shrink-0 text-slate-400" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-extrabold text-[#0F172A]">
                        {title}
                      </div>
                      <div className="truncate text-xs font-semibold text-slate-600">
                        {subtitle}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 108 Trauma Summary Card */}
          <section className="rounded-2xl border-2 border-[#0F172A] bg-white p-4 shadow-sm">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold tracking-wider text-[#0F172A] uppercase">
                108 Paramedic Trauma Summary
              </span>
              <span
                className="rounded-md px-2 py-0.5 text-[10px] font-extrabold"
                style={{
                  backgroundColor: confidence.bgHex,
                  color: confidence.textHex,
                  border: `1px solid ${confidence.borderHex}`,
                }}
              >
                {confidence.shortLabel}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg bg-[#F8FAFC] p-2.5">
                <div className="text-[10px] font-bold text-slate-500">VEHICLE</div>
                <div className="mt-0.5 font-extrabold text-[#0F172A]">
                  {plan.vehicle.name}
                </div>
              </div>
              <div className="rounded-lg bg-[#F8FAFC] p-2.5">
                <div className="text-[10px] font-bold text-slate-500">
                  PLAN READY IN
                </div>
                <div className="mt-0.5 font-extrabold text-[#16A34A]">
                  {readyInSeconds.toFixed(1)}s (OFFLINE)
                </div>
              </div>
              <div className="rounded-lg bg-[#F8FAFC] p-2.5">
                <div className="text-[10px] font-bold text-slate-500">
                  TRAPPED SEAT
                </div>
                <div className="mt-0.5 font-extrabold text-[#0F172A]">
                  {SEAT_LABELS[trappedSeat]}
                </div>
              </div>
              <div className="rounded-lg bg-[#F8FAFC] p-2.5">
                <div className="text-[10px] font-bold text-slate-500">
                  CRUSHED ZONES
                </div>
                <div className="mt-0.5 font-extrabold text-[#DC2626]">
                  {damagedZones.length > 0
                    ? damagedZones.map((z) => z.toUpperCase()).join(', ')
                    : 'NONE'}
                </div>
              </div>
            </div>

            <div className="mt-2.5 rounded-lg bg-[#F1F5F9] p-2.5 font-mono text-[11px] leading-relaxed whitespace-pre-wrap text-slate-700">
              {handoffText}
            </div>
          </section>
        </div>
      </div>

      {/* Sticky Footer Actions */}
      <div className="shrink-0 border-t border-[#E2E8F0] bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto grid w-full max-w-xl grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="flex h-16 items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-3 text-sm font-extrabold text-white active:bg-slate-800"
          >
            {copied ? (
              <>
                <Check className="h-5 w-5 text-[#4ADE80]" />
                <span>COPIED 108</span>
              </>
            ) : (
              <>
                <ClipboardCopy className="h-5 w-5" />
                <span>COPY FOR 108</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              window.setTimeout(() => window.print(), 120);
            }}
            className="flex h-16 items-center justify-center gap-2 rounded-xl border-2 border-[#0F172A] bg-white px-3 text-sm font-extrabold text-[#0F172A] active:bg-slate-100"
          >
            <Printer className="h-5 w-5" />
            <span>PRINT CARD</span>
          </button>
        </div>
      </div>
    </div>
  );
}
