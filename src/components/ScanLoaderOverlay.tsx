interface ScanLoaderOverlayProps {
  vehicleName: string | null;
}

/**
 * Snappy animated X-Ray chassis scan overlay shown briefly while
 * switching into a vehicle's extrication cockpit.
 */
export function ScanLoaderOverlay({ vehicleName }: ScanLoaderOverlayProps) {
  if (!vehicleName) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print fixed inset-0 z-[90] flex items-center justify-center bg-[#0F172A]/85 px-6 backdrop-blur-sm"
    >
      <div className="relative flex w-full max-w-xs flex-col items-center overflow-hidden rounded-2xl border border-sky-400/30 bg-[#0F172A] p-6 text-center text-white shadow-2xl">
        {/* Sweeping Top Laser Bar */}
        <div className="sx-loader-bar absolute top-0 left-0 h-1 w-1/2 bg-gradient-to-r from-transparent via-sky-400 to-transparent" />

        {/* Spinning Dual-Ring X-Ray Reticle */}
        <div className="relative flex h-20 w-20 items-center justify-center">
          <div className="sx-spin-slow absolute inset-0 rounded-full border-2 border-dashed border-sky-400/70" />
          <div className="sx-spin-reverse absolute inset-2 rounded-full border-2 border-t-emerald-400 border-r-transparent border-b-amber-400 border-l-transparent" />
          <span className="sx-pulse h-3.5 w-3.5 rounded-full bg-sky-400 shadow-[0_0_12px_#38BDF8]" />
        </div>

        <div className="mt-4 text-[10px] font-extrabold tracking-[0.2em] text-sky-400 uppercase">
          X-RAY SCANNING CHASSIS
        </div>
        <div className="mt-1 text-lg font-black tracking-tight text-white">
          {vehicleName}
        </div>
        <div className="mt-2 text-[11px] font-bold text-slate-400">
          Solving 8px safe cuts • Verifying shutoffs
        </div>
      </div>
    </div>
  );
}
