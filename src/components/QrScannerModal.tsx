import { useEffect, useState } from 'react';
import { ArrowLeft, Flashlight } from 'lucide-react';
import type { VehicleProfile } from '../types/schema';

interface QrScannerModalProps {
  isOpen: boolean;
  vehicles: VehicleProfile[];
  plateMap: Record<string, string>;
  onClose: () => void;
  onVehicleMatched: (vehicle: VehicleProfile) => void;
  matchVehicle: (
    rawText: string,
    vehicles: VehicleProfile[],
    plateMap?: Record<string, string>
  ) => VehicleProfile | null;
  startScanner: (
    elementId: string,
    onDecoded: (decodedText: string) => void,
    onError?: (err: string) => void
  ) => Promise<() => Promise<void>>;
}

const DEMO_PLATES: { plate: string; label: string }[] = [
  { plate: 'KL-07-EV-2026', label: 'Nexon EV' },
  { plate: 'MH-12-CNG-4410', label: 'WagonR CNG' },
  { plate: 'TN-09-ICNG-88', label: 'Punch iCNG' },
];

export function QrScannerModal({
  isOpen,
  vehicles,
  plateMap,
  onClose,
  onVehicleMatched,
  matchVehicle,
  startScanner,
}: QrScannerModalProps) {
  const [torch, setTorch] = useState(false);
  const [plateInput, setPlateInput] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    let active = true;
    let stopFn: (() => Promise<void>) | null = null;

    const handleDecoded = (decodedText: string) => {
      if (!active) return;
      const found = matchVehicle(decodedText, vehicles, plateMap);
      if (found) {
        setStatusMessage(null);
        onVehicleMatched(found);
      } else {
        setStatusMessage(`Scanned "${decodedText}" — no matching vehicle found.`);
      }
    };

    startScanner(
      'smart-xray-qr-reader',
      handleDecoded,
      (err) => {
        if (active) setStatusMessage(err);
      }
    )
      .then((fn) => {
        if (active) {
          stopFn = fn;
          setStatusMessage(null);
        } else {
          void fn();
        }
      })
      .catch(() => {
        if (active) {
          setStatusMessage('Camera unavailable — tap a Demo Plate below.');
        }
      });

    return () => {
      active = false;
      if (stopFn) {
        void stopFn();
      }
    };
  }, [isOpen, matchVehicle, onVehicleMatched, plateMap, startScanner, vehicles]);

  if (!isOpen) return null;

  const handleLookup = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const found = matchVehicle(trimmed, vehicles, plateMap);
    if (found) {
      setPlateInput('');
      setStatusMessage(null);
      onVehicleMatched(found);
    } else {
      const fallback = vehicles.find((v) => v.fuelType === 'RETROFIT_FALLBACK');
      if (fallback) {
        onVehicleMatched(fallback);
      } else {
        setStatusMessage(`No vehicle matched "${trimmed}".`);
      }
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Scan Rescue QR or Number Plate"
      className="fixed inset-0 z-50 flex min-h-[100dvh] w-full flex-col bg-[#0F172A] text-white"
    >
      {/* Top Dark Bar */}
      <header className="shrink-0 pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-16 w-full max-w-xl items-center justify-between px-3">
          <button
            type="button"
            onClick={onClose}
            className="flex h-14 items-center gap-2 px-2 text-base font-extrabold text-white active:opacity-70"
          >
            <ArrowLeft className="h-6 w-6" />
            Back
          </button>
          <div className="text-sm font-extrabold tracking-tight">
            Scan Rescue QR / Plate
          </div>
          <button
            type="button"
            onClick={() => setTorch((t) => !t)}
            aria-pressed={torch}
            aria-label="Toggle torch"
            className={`grid h-14 w-14 place-items-center rounded-xl transition-colors ${
              torch
                ? 'bg-[#F59E0B] text-[#0F172A]'
                : 'bg-white/10 text-white active:bg-white/20'
            }`}
          >
            <Flashlight className="h-6 w-6" />
          </button>
        </div>
      </header>

      {/* Center Camera Viewfinder */}
      <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-4 py-4">
        <div
          className="relative flex h-60 w-60 items-center justify-center overflow-hidden rounded-3xl bg-slate-800/70"
          style={{
            boxShadow: torch
              ? '0 0 80px 12px rgba(250, 204, 21, 0.25)'
              : undefined,
          }}
        >
          {/* Live html5-qrcode camera mount */}
          <div
            id="smart-xray-qr-reader"
            className="h-full w-full overflow-hidden rounded-3xl"
          />

          {/* Animated Green Corner Scan Brackets */}
          {[
            'top-0 left-0 border-t-4 border-l-4 rounded-tl-3xl',
            'top-0 right-0 border-t-4 border-r-4 rounded-tr-3xl',
            'bottom-0 left-0 border-b-4 border-l-4 rounded-bl-3xl',
            'bottom-0 right-0 border-b-4 border-r-4 rounded-br-3xl',
          ].map((cls) => (
            <span
              key={cls}
              className={`sx-pulse pointer-events-none absolute h-12 w-12 border-[#16A34A] ${cls}`}
            />
          ))}
          <span className="sx-scan pointer-events-none absolute inset-x-4 h-0.5 bg-[#16A34A] shadow-[0_0_12px_#16A34A]" />
        </div>

        <p className="mt-5 text-center text-sm font-bold text-slate-300">
          Align windshield ISO Rescue QR sticker
        </p>
        {statusMessage && (
          <p className="mt-1.5 max-w-sm text-center text-xs font-semibold text-amber-300">
            {statusMessage}
          </p>
        )}
      </div>

      {/* Rounded-Top White Bottom Sheet */}
      <div className="shrink-0 rounded-t-3xl bg-white px-4 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-[#0F172A] shadow-2xl">
        <div className="mx-auto w-full max-w-xl">
          <div className="mb-3 text-xs font-extrabold tracking-[0.15em] text-slate-500">
            INSTANT OFFLINE DEMO PLATES (1-TAP)
          </div>

          {/* Indian Number Plate Styled Demo Chips */}
          <div className="flex flex-col gap-2">
            {DEMO_PLATES.map((item) => (
              <button
                key={item.plate}
                type="button"
                onClick={() => handleLookup(item.plate)}
                className="flex h-14 w-full items-center gap-3 rounded-lg border-2 border-[#0F172A] bg-[#FDE047]/50 px-3 text-left transition-colors active:bg-[#FDE047]"
              >
                <span className="rounded bg-[#0F172A] px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                  IND
                </span>
                <span className="font-mono text-base font-extrabold tracking-widest sm:text-lg">
                  {item.plate}
                </span>
                <span className="ml-auto text-xs font-extrabold text-[#0F172A]">
                  • {item.label}
                </span>
              </button>
            ))}
          </div>

          {/* Manual Plate / QR Entry */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleLookup(plateInput);
            }}
            className="mt-3 flex gap-2"
          >
            <input
              type="text"
              value={plateInput}
              onChange={(e) => setPlateInput(e.target.value)}
              placeholder="Manual plate / QR code"
              className="h-14 min-w-0 flex-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 font-mono text-base font-bold uppercase text-[#0F172A] outline-none focus:border-[#0F172A]"
            />
            <button
              type="submit"
              className="h-14 w-20 shrink-0 rounded-xl bg-[#0F172A] text-lg font-extrabold text-white active:bg-slate-700"
            >
              GO
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
