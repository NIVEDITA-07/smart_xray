import { AlertTriangle, Clock } from 'lucide-react';

interface PeelPeekBannerProps {
  safetyLocks: string[];
  waitSeconds?: number | null;
}

export function PeelPeekBanner({
  safetyLocks,
  waitSeconds,
}: PeelPeekBannerProps) {
  const waitLabel =
    typeof waitSeconds === 'number' && waitSeconds > 0
      ? waitSeconds >= 60
        ? `${Math.ceil(waitSeconds / 60)} MIN`
        : `${waitSeconds} SEC`
      : 'NONE';

  return (
    <section
      aria-label="Mandatory Safety Doctrine"
      className="rounded-xl bg-[#F59E0B] p-3 text-[#0F172A] shadow-sm"
    >
      <div className="flex items-start gap-2 text-[13px] font-extrabold leading-tight">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
        <span>PEEL &amp; PEEK BEFORE EVERY CUT • OFFICER IN CHARGE DECIDES</span>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#0F172A] px-3 text-xs font-extrabold text-white">
          <Clock className="h-3.5 w-3.5" />
          CAPACITOR WAIT {waitLabel}
        </span>

        {safetyLocks.length > 1 && (
          <span className="inline-flex items-center rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-extrabold text-[#0F172A]">
            5-10-20 AIRBAG STANDOFF
          </span>
        )}
      </div>
    </section>
  );
}
