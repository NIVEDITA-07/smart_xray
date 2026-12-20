import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  HelpCircle,
  QrCode,
  Search,
  X,
  Zap,
} from 'lucide-react';
import type { FuelType, VehicleProfile } from '../types/schema';
import type { SupportedLang } from '../audio/voiceCommander';
import { TRANSLATIONS } from '../audio/i18n';
import {
  getVehicleConfidence,
  OFFLINE_CATALOG_KB,
} from '../data/vehicles/confidenceTier';

type PickerMode = 'home' | 'models';

interface VehiclePickerProps {
  mode: PickerMode;
  vehicles: VehicleProfile[];
  lang: SupportedLang;
  isOnline: boolean;
  localCngRetrofitToggle: boolean;
  onChangeLang: (lang: SupportedLang) => void;
  onToggleLocalCng: () => void;
  onSelectVehicle: (vehicle: VehicleProfile) => void;
  onOpenQrScanner: () => void;
  onBrowseAllModels: () => void;
  onBackHome: () => void;
}

const LANG_ITEMS: { id: SupportedLang; label: string; short: string }[] = [
  { id: 'en', label: 'EN', short: 'EN' },
  { id: 'hi', label: 'हिन्दी', short: 'HI' },
  { id: 'ml', label: 'മലയാളം', short: 'ML' },
  { id: 'ta', label: 'தமிழ்', short: 'TA' },
];

const FUEL_COLOR: Record<FuelType, string> = {
  EV: '#EA580C',
  CNG_FACTORY: '#DC2626',
  CNG_TWIN: '#DC2626',
  HYBRID: '#0284C7',
  PETROL_BORON: '#0F172A',
  RETROFIT_FALLBACK: '#DC2626',
};

const FUEL_SHORT_LABEL: Record<FuelType, string> = {
  EV: 'EV',
  CNG_FACTORY: 'CNG',
  CNG_TWIN: 'TWIN iCNG',
  HYBRID: 'HYBRID',
  PETROL_BORON: 'BORON SUV',
  RETROFIT_FALLBACK: 'FALLBACK',
};

function matchesFuelFilter(v: VehicleProfile, filter: string): boolean {
  if (v.fuelType === 'RETROFIT_FALLBACK') return false;
  if (filter === 'ALL') return true;
  if (filter === 'EV') return v.fuelType === 'EV';
  if (filter === 'CNG')
    return v.fuelType === 'CNG_FACTORY' || v.fuelType === 'CNG_TWIN';
  if (filter === 'HYBRID') return v.fuelType === 'HYBRID';
  if (filter === 'BORON SUV' || filter === 'SUV')
    return v.fuelType === 'PETROL_BORON';
  return true;
}

function matchesSearchQuery(v: VehicleProfile, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack = [
    v.brand,
    v.name,
    v.fuelType,
    FUEL_SHORT_LABEL[v.fuelType],
    v.yearRange,
    v.sourceNote,
    ...v.qrCodes,
  ]
    .join(' ')
    .toLowerCase();
  return haystack.includes(q);
}

export function VehiclePicker({
  mode,
  vehicles,
  lang,
  isOnline,
  localCngRetrofitToggle,
  onChangeLang,
  onToggleLocalCng,
  onSelectVehicle,
  onOpenQrScanner,
  onBrowseAllModels,
  onBackHome,
}: VehiclePickerProps) {
  const [homeQuery, setHomeQuery] = useState('');
  const [homeFuel, setHomeFuel] = useState('ALL');

  const [listQuery, setListQuery] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('All Brands');
  const [listFuel, setListFuel] = useState('ALL');
  const [listTier, setListTier] = useState<'ALL' | 1 | 2>('ALL');
  const t = TRANSLATIONS[lang];

  const getTierLabel = (tier: 1 | 2 | 3) =>
    tier === 1 ? t.t1Verified : tier === 2 ? t.t2Platform : t.t3Conservative;

  const fallbackVehicle = useMemo(
    () =>
      vehicles.find((v) => v.fuelType === 'RETROFIT_FALLBACK') ??
      vehicles[vehicles.length - 1],
    [vehicles]
  );

  const brandOptions = useMemo(() => {
    const set = new Set<string>();
    vehicles.forEach((v) => {
      if (v.fuelType !== 'RETROFIT_FALLBACK' && v.brand.trim()) {
        const shortBrand = v.brand.split(' ')[0];
        set.add(shortBrand);
      }
    });
    return ['All Brands', ...Array.from(set)];
  }, [vehicles]);

  const homeVehicles = useMemo(() => {
    const filtered = vehicles.filter(
      (v) => matchesFuelFilter(v, homeFuel) && matchesSearchQuery(v, homeQuery)
    );
    return homeQuery.trim() ? filtered : filtered.slice(0, 3);
  }, [vehicles, homeFuel, homeQuery]);

  const modelListVehicles = useMemo(() => {
    return vehicles.filter((v) => {
      if (v.fuelType === 'RETROFIT_FALLBACK') return false;
      const brandOk =
        selectedBrand === 'All Brands' ||
        v.brand.toLowerCase().includes(selectedBrand.toLowerCase());
      const tier = getVehicleConfidence(v, false).tier;
      const tierOk = listTier === 'ALL' || tier === listTier;
      return (
        brandOk &&
        tierOk &&
        matchesFuelFilter(v, listFuel) &&
        matchesSearchQuery(v, listQuery)
      );
    });
  }, [vehicles, selectedBrand, listTier, listFuel, listQuery]);

  const cycleLang = () => {
    const idx = LANG_ITEMS.findIndex((l) => l.id === lang);
    onChangeLang(LANG_ITEMS[(idx + 1) % LANG_ITEMS.length].id);
  };

  if (mode === 'models') {
    const currentShortLang =
      LANG_ITEMS.find((l) => l.id === lang)?.short ?? 'EN';

    return (
      <div className="flex min-h-[100dvh] w-full flex-col bg-[#F8FAFC] text-[#0F172A]">
        {/* Sticky Top Bar */}
        <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white pt-[env(safe-area-inset-top)]">
          <div className="mx-auto flex h-16 w-full max-w-xl items-center justify-between gap-2 px-4">
            <button
              type="button"
              onClick={onBackHome}
              className="flex h-14 items-center gap-1.5 pr-2 text-sm font-extrabold text-[#0F172A] active:opacity-70"
            >
              <ArrowLeft className="h-5 w-5" />
              {t.home}
            </button>
            <h1 className="flex-1 text-center text-sm font-extrabold tracking-tight text-[#0F172A]">
              {t.selectVehicleVariant}
            </h1>
            <button
              type="button"
              onClick={cycleLang}
              className="flex h-14 min-w-[56px] items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs font-extrabold text-[#0F172A]"
            >
              {currentShortLang}
            </button>
          </div>

          {/* Sticky Search + Brand + Fuel Filters */}
          <div className="mx-auto flex w-full max-w-xl flex-col gap-2.5 bg-white px-4 pb-3">
            <div className="flex min-h-[60px] items-center gap-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-1">
              <Search className="h-5 w-5 shrink-0 text-slate-500" />
              <input
                type="text"
                value={listQuery}
                onChange={(e) => setListQuery(e.target.value)}
                placeholder={t.filterModelsPlaceholder}
                className="min-w-0 flex-1 bg-transparent text-sm font-semibold text-[#0F172A] outline-none placeholder:text-slate-400"
              />
              {listQuery && (
                <button
                  type="button"
                  onClick={() => setListQuery('')}
                  aria-label="Clear search"
                  className="grid h-14 w-14 -mr-2 place-items-center rounded-lg bg-slate-200/80 text-slate-700"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>

            {/* Brand Pills */}
            <div className="-mx-4 flex gap-2 overflow-x-auto px-4">
              {brandOptions.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setSelectedBrand(b)}
                  className={`h-14 shrink-0 rounded-full border px-5 text-xs font-extrabold tracking-wider transition-colors ${
                    selectedBrand === b
                      ? 'border-[#0F172A] bg-[#0F172A] text-white'
                      : 'border-[#E2E8F0] bg-white text-[#0F172A]'
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>

            {/* Fuel & Tier Filter Pills */}
            <div className="-mx-4 flex gap-2 overflow-x-auto px-4">
              {['ALL', 'EV', 'CNG', 'HYBRID', 'SUV'].map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setListFuel(f)}
                  className={`h-14 shrink-0 rounded-full border px-5 text-xs font-extrabold tracking-wider transition-colors ${
                    listFuel === f
                      ? 'border-[#0F172A] bg-[#0F172A] text-white'
                      : 'border-[#E2E8F0] bg-white text-[#0F172A]'
                  }`}
                >
                  {f}
                </button>
              ))}
              {(
                [
                  ['ALL', t.allTiers],
                  [1, t.t1Verified],
                  [2, t.t2Platform],
                ] as const
              ).map(([tierVal, label]) => (
                <button
                  key={String(tierVal)}
                  type="button"
                  onClick={() => setListTier(tierVal)}
                  className={`h-14 shrink-0 rounded-full border px-4 text-xs font-extrabold tracking-wider transition-colors ${
                    listTier === tierVal
                      ? 'border-[#16A34A] bg-[#16A34A] text-white'
                      : 'border-[#E2E8F0] bg-white text-slate-700'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
              <span>
                {modelListVehicles.length} / {vehicles.length - 1} {t.showingModels}
              </span>
              <span>{t.offlineBadge} • {OFFLINE_CATALOG_KB} KB</span>
            </div>
          </div>
        </header>

        {/* Scrollable Model Cards */}
        <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-3 p-4">
          {modelListVehicles.map((v) => {
            const conf = getVehicleConfidence(v, localCngRetrofitToggle);
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => onSelectVehicle(v)}
                className="flex min-h-[88px] w-full items-center gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 text-left shadow-sm transition-colors active:bg-slate-50"
              >
                <div className="min-w-0 flex-1">
                  <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                    <span
                      className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-extrabold tracking-widest text-white"
                      style={{ backgroundColor: FUEL_COLOR[v.fuelType] }}
                    >
                      {v.fuelType === 'EV' && <Zap className="h-3 w-3" />}
                      {FUEL_SHORT_LABEL[v.fuelType]}
                    </span>
                    <span
                      className="rounded-md px-2 py-0.5 text-[10px] font-extrabold tracking-wider"
                      style={{
                        backgroundColor: conf.bgHex,
                        color: conf.textHex,
                        border: `1px solid ${conf.borderHex}`,
                      }}
                    >
                      {getTierLabel(conf.tier)}
                    </span>
                    <span className="text-xs font-bold text-slate-400">
                      {v.yearRange}
                    </span>
                  </div>
                  <div className="text-base font-extrabold leading-tight text-[#0F172A]">
                    {v.name}
                  </div>
                  <div className="mt-0.5 text-xs font-bold text-slate-500">
                    {v.brand} • {v.shutoffs.length}{' '}
                    {v.shutoffs.length === 1 ? t.shutoffSingular : t.shutoffPlural}
                  </div>
                </div>
                <span className="text-xl font-extrabold text-[#0F172A]">→</span>
              </button>
            );
          })}

          {modelListVehicles.length === 0 && (
            <div className="grid h-24 place-items-center rounded-2xl border border-dashed border-slate-300 bg-white text-sm font-extrabold text-slate-400">
              {t.noMatchingVehicle}
            </div>
          )}
        </main>

        {/* Sticky Fallback Footer */}
        {fallbackVehicle && (
          <div className="sticky bottom-0 z-20 border-t border-[#E2E8F0] bg-[#F8FAFC]/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md">
            <div className="mx-auto w-full max-w-xl">
              <button
                type="button"
                onClick={() => onSelectVehicle(fallbackVehicle)}
                className="flex min-h-[64px] w-full items-center gap-3 rounded-2xl border-2 border-dashed border-[#DC2626] bg-white px-4 py-3 text-left text-sm font-extrabold text-[#DC2626] active:bg-red-50"
              >
                <HelpCircle className="h-7 w-7 shrink-0" />
                <span>{t.cantFindFallback}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  /* ---------- SCREEN 01: HOME ---------- */
  return (
    <div className="flex min-h-[100dvh] w-full flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Sticky Top Header (Centered Minimal SMART X-RAY Wordmark) */}
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white pt-[env(safe-area-inset-top)]">
        <div className="relative mx-auto flex h-16 w-full max-w-xl items-center justify-center px-4">
          <div className="flex items-center gap-2">
            <img
              src="/favicon.svg"
              alt="Smart X-Ray Logo"
              className="h-8 w-8 rounded-lg shadow-sm"
            />
            <span className="text-lg font-extrabold tracking-[0.1em] text-[#0F172A]">
              SMART X-RAY
            </span>
          </div>

          {!isOnline ? (
            <span className="absolute right-4 flex h-8 items-center gap-1.5 rounded-full bg-[#16A34A] px-2.5 text-[10px] font-extrabold text-white">
              <span className="sx-pulse h-2 w-2 rounded-full bg-white" />
              {t.offlineBadge}
            </span>
          ) : (
            <span className="absolute right-4 flex h-7 items-center gap-1 rounded-full border border-[#86EFAC] bg-[#DCFCE7] px-2 text-[10px] font-extrabold text-[#15803D]">
              {t.zeroKbNet}
            </span>
          )}
        </div>

        {/* Live Offline Footprint Telemetry Bar */}
        <div className="mx-auto flex w-full max-w-xl items-center justify-between gap-2 border-t border-[#F1F5F9] bg-[#F8FAFC] px-4 py-1.5 text-[10px] font-extrabold tracking-wider text-slate-600">
          <span>
            {vehicles.length} {t.offlinePwaModels}
          </span>
          <span>{t.catalogFootprint}</span>
        </div>

        {/* 4-Language Segmented Row (EN | हिन्दी | മലയാളം | தமிழ்) */}
        <div className="mx-auto w-full max-w-xl px-4 pb-3">
          <div
            role="group"
            aria-label="Language selector"
            className="flex min-h-[64px] rounded-xl border border-[#E2E8F0] bg-white p-1"
          >
            {LANG_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeLang(item.id)}
                className={`min-h-[56px] flex-1 rounded-lg px-1 text-xs font-extrabold transition-colors ${
                  lang === item.id
                    ? 'bg-[#0F172A] text-white'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Scrollable Home Content */}
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-4 p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        {/* 76px Tall Brand / Model / Variant Search Bar */}
        <div className="flex h-[76px] items-center gap-3 rounded-2xl border border-[#E2E8F0] bg-white px-4 shadow-sm">
          <Search className="h-5 w-5 shrink-0 text-slate-600" />
          <input
            type="text"
            value={homeQuery}
            onChange={(e) => setHomeQuery(e.target.value)}
            placeholder={t.searchHomePlaceholder}
            className="min-w-0 flex-1 bg-transparent text-sm font-semibold text-[#0F172A] outline-none placeholder:text-slate-400"
          />
          {homeQuery && (
            <button
              type="button"
              onClick={() => setHomeQuery('')}
              aria-label="Clear search"
              className="grid h-10 w-10 place-items-center rounded-lg bg-slate-100 text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Hero Dark Scan Card */}
        <button
          type="button"
          onClick={onOpenQrScanner}
          className="flex min-h-[116px] w-full flex-col justify-between gap-3 rounded-2xl bg-[#0F172A] p-5 text-left text-white shadow-sm transition-colors active:bg-slate-800"
        >
          <QrCode className="h-9 w-9 text-white" />
          <div>
            <div className="text-xl font-extrabold leading-tight tracking-tight">
              {t.scanTitle}
            </div>
            <div className="mt-1 text-sm font-bold text-slate-300">
              {t.scanSubtitle}
            </div>
          </div>
        </button>

        {/* Local CNG Kit Toggle Card */}
        <button
          type="button"
          onClick={onToggleLocalCng}
          aria-pressed={localCngRetrofitToggle}
          className={`flex min-h-[72px] w-full items-center justify-between rounded-2xl border-2 px-4 py-3 text-left transition-colors ${
            localCngRetrofitToggle
              ? 'border-[#F59E0B] bg-[#FEF3C7]'
              : 'border-[#F59E0B]/50 bg-white'
          }`}
        >
          <div className="pr-3">
            <div className="text-base font-extrabold text-[#0F172A]">
              {t.localCngKit}
            </div>
            <div className="text-xs font-bold text-[#B45309]">
              {t.localCngSubtitle}
            </div>
          </div>
          <span className="flex shrink-0 items-center gap-2 text-xs font-extrabold text-[#0F172A]">
            {localCngRetrofitToggle ? t.on : t.off}
            <span
              className="relative h-8 w-14 rounded-full transition-colors"
              style={{
                backgroundColor: localCngRetrofitToggle ? '#F59E0B' : '#CBD5E1',
              }}
            >
              <span
                className="absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all"
                style={{ left: localCngRetrofitToggle ? 28 : 4 }}
              />
            </span>
          </span>
        </button>

        {/* Horizontal Swipeable Fuel Filter Pills (Scrollbar Hidden) */}
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4">
          {['ALL', 'EV', 'CNG', 'HYBRID', 'BORON SUV'].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setHomeFuel(f)}
              className={`h-14 shrink-0 rounded-full border px-6 text-sm font-extrabold tracking-wider transition-colors ${
                homeFuel === f
                  ? 'border-[#0F172A] bg-[#0F172A] text-white'
                  : 'border-[#E2E8F0] bg-white text-[#0F172A]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Browse All Models Row */}
        <button
          type="button"
          onClick={onBrowseAllModels}
          className="flex h-14 w-full items-center justify-between px-1 text-base font-extrabold text-[#0F172A] active:opacity-70"
        >
          <span>{t.browseAllModels}</span>
          <span className="text-lg">→</span>
        </button>

        {/* Quick-Access Vehicle Cards */}
        <div className="flex flex-col gap-3">
          {homeVehicles.map((v) => {
            const conf = getVehicleConfidence(v, localCngRetrofitToggle);
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => onSelectVehicle(v)}
                className="w-full rounded-2xl border border-[#E2E8F0] bg-white p-4 text-left shadow-sm transition-colors active:bg-slate-50"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-extrabold tracking-widest text-white"
                      style={{ backgroundColor: FUEL_COLOR[v.fuelType] }}
                    >
                      {v.fuelType === 'EV' && <Zap className="h-3 w-3" />}
                      {FUEL_SHORT_LABEL[v.fuelType]}
                    </span>
                    <span
                      className="rounded-md px-2 py-0.5 text-[10px] font-extrabold tracking-wider"
                      style={{
                        backgroundColor: conf.bgHex,
                        color: conf.textHex,
                        border: `1px solid ${conf.borderHex}`,
                      }}
                    >
                      {getTierLabel(conf.tier)}
                    </span>
                  </div>
                  <span className="text-xs font-bold text-slate-500">
                    {v.yearRange}
                  </span>
                </div>
                <div className="mt-3 text-xl font-extrabold text-[#0F172A]">
                  {v.name}
                </div>
                <div className="mt-2 flex items-center justify-between text-xs font-extrabold text-[#B45309]">
                  <span className="flex items-center gap-1.5">
                    <AlertTriangle className="h-4 w-4" />
                    {v.shutoffs.length}{' '}
                    {v.shutoffs.length === 1 ? t.shutoffSingular : t.shutoffPlural}
                  </span>
                  <span className="text-base text-[#0F172A]">→</span>
                </div>
              </button>
            );
          })}

          {homeVehicles.length === 0 && (
            <div className="grid h-16 place-items-center rounded-2xl border border-dashed border-slate-300 bg-white text-sm font-extrabold text-slate-400">
              {t.noMatchHome}
            </div>
          )}
        </div>

        {/* Unlisted Wreck Conservative Fallback */}
        {fallbackVehicle && (
          <button
            type="button"
            onClick={() => onSelectVehicle(fallbackVehicle)}
            className="flex min-h-[80px] w-full items-center gap-4 rounded-2xl border-2 border-dashed border-[#DC2626] bg-[#DC2626]/5 px-4 py-3 text-left text-[#DC2626] active:bg-[#DC2626]/10"
          >
            <HelpCircle className="h-8 w-8 shrink-0" />
            <div>
              <div className="text-base font-extrabold leading-tight">
                {t.unlistedWreckTitle}
              </div>
              <div className="mt-0.5 text-sm font-bold">{t.unlistedWreckSubtitle}</div>
            </div>
          </button>
        )}
      </main>
    </div>
  );
}
