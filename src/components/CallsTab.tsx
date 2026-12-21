import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  BellOff,
  MessageSquare,
  Phone,
  PhoneMissed,
  Search,
} from 'lucide-react';
import type { CallDirection, CustomerRecord, Language } from '../types';
import type { Translations } from '../utils/i18n';
import { formatDateTime } from '../utils/smsEngine';

interface CallsTabProps {
  lang: Language;
  t: Translations;
  customers: CustomerRecord[];
  callsToday: number;
  activeSimSlot: string;
  onSelectCustomer: (customer: CustomerRecord) => void;
  onQuickCall: (phoneNumber: string, simSlotLabel: string) => void;
  onOpenDialpad: () => void;
}

function DirectionIcon({ direction }: { direction: CallDirection }) {
  if (direction === 'outgoing') {
    return <ArrowUpRight className="h-3.5 w-3.5 text-[#15803D]" />;
  }
  if (direction === 'missed') {
    return <PhoneMissed className="h-3.5 w-3.5 text-[#B45309]" />;
  }
  return <ArrowDownLeft className="h-3.5 w-3.5 text-[#8C5E00]" />;
}

export function CallsTab({
  lang,
  t,
  customers,
  callsToday,
  activeSimSlot,
  onSelectCustomer,
  onQuickCall,
  onOpenDialpad,
}: CallsTabProps) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...customers].sort(
      (a, b) => new Date(b.lastCallAt).getTime() - new Date(a.lastCallAt).getTime(),
    );
    if (!q) return sorted;
    return sorted.filter(
      (c) =>
        c.phoneNumber.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q),
    );
  }, [customers, query]);

  return (
    <div className="space-y-4 pb-24">
      {/* Animated Top Hero Counter — "Appels aujourd'hui | مكالمات اليوم" */}
      <section className="relative rounded-[22px] p-[2px] eb-hero-glow-border shadow-[0_8px_28px_-10px_rgba(255,184,0,0.45)]">
        <div className="relative overflow-hidden rounded-[20px] bg-[#FFFFFF]/95 px-4 py-3.5 min-[380px]:px-5 min-[380px]:py-4 sm:px-6 sm:py-5 flex items-center justify-between gap-3 sm:gap-4">
          {/* Organic warm breathing orbs */}
          <div className="pointer-events-none eb-hero-orb-a absolute -top-10 -start-10 h-32 w-32 rounded-full bg-[#FFB800]/22 blur-2xl" />
          <div className="pointer-events-none eb-hero-orb-b absolute -bottom-12 -end-8 h-36 w-36 rounded-full bg-[#FF9E00]/18 blur-2xl" />

          <div className="relative min-w-0">
            <p className="text-[11px] min-[380px]:text-xs sm:text-sm font-bold text-[#8C5E00] leading-snug">
              <span className="sm:hidden">{t.callsTodayLabel}</span>
              <span className="hidden sm:inline">Appels aujourd&apos;hui | مكالمات اليوم</span>
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-3xl min-[380px]:text-4xl sm:text-5xl font-extrabold tracking-tight text-[#1E1B18] tabular-nums leading-none">
                {callsToday}
              </span>
              <span className="text-xs font-semibold text-[#6A6156]">
                {lang === 'ar'
                  ? callsToday === 1
                    ? 'مكالمة'
                    : 'مكالمات'
                  : callsToday === 1
                    ? 'appel'
                    : 'appels'}
              </span>
            </div>
          </div>

          <div className="relative shrink-0 h-12 w-12 min-[380px]:h-14 min-[380px]:w-14 sm:h-16 sm:w-16 overflow-hidden rounded-2xl flex items-center justify-center">
            <img
              src="/assets/aistudio/image_22459825.png"
              alt="Engineer Burger Call"
              className="h-full w-full object-contain scale-[1.48] mix-blend-multiply select-none"
            />
          </div>
        </div>
      </section>

      {/* Search Bar */}
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 -translate-y-1/2 start-3.5 h-4.5 w-4.5 text-[#8C8275]" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.searchPlaceholder}
          className="w-full h-11 min-[380px]:h-12 rounded-2xl border border-[#E6DEC9] bg-[#FFFFFF] ps-10 min-[380px]:ps-11 pe-3 min-[380px]:pe-4 text-[12.5px] min-[380px]:text-sm text-[#1E1B18] placeholder:text-[#8C8275] shadow-xs focus:border-[#FFB800] focus:outline-none focus:ring-2 focus:ring-[#FFB800]/25 transition-all"
        />
      </div>

      {/* Empty State or Chronological Call List */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-[#E6DEC9] bg-[#FFFFFF] px-5 py-7 min-[380px]:px-6 min-[380px]:py-10 text-center shadow-xs">
          <div className="mx-auto mb-3.5 h-15 w-15 rounded-2xl bg-[#FFF6DC] border border-[#F3D88B] flex items-center justify-center">
            <Phone className="h-6.5 w-6.5 text-[#8C5E00]" />
          </div>
          <p className="text-base font-bold text-[#1E1B18]">
            {t.emptyCallsMessage}
          </p>
          <p className="mt-2 mx-auto max-w-sm text-xs sm:text-sm text-[#6A6156] leading-relaxed">
            {t.emptyCallsHint}
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#E6DEC9] bg-[#FFFFFF] overflow-hidden shadow-xs divide-y divide-[#E6DEC9]">
          {filtered.map((customer) => {
            const hasName = customer.name.trim().length > 0;
            const displayInitial = hasName
              ? customer.name.trim().charAt(0).toUpperCase()
              : customer.phoneNumber.replace(/\D/g, '').slice(-2) || '#';

            return (
              <div
                key={customer.id}
                onClick={() => onSelectCustomer(customer)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectCustomer(customer);
                  }
                }}
                className="flex items-center justify-between gap-3 px-4 py-3.5 hover:bg-[#F9F6F0] active:bg-[#F5EFE6] transition-colors cursor-pointer"
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <div
                    className={`shrink-0 h-11 w-11 rounded-full flex items-center justify-center text-sm font-bold border ${
                      customer.excluded
                        ? 'bg-[#F5EFE6] border-[#E6DEC9] text-[#8C8275]'
                        : 'bg-[#FFF6DC] border-[#F3D88B] text-[#8C5E00]'
                    }`}
                  >
                    {displayInitial}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <p
                        className={`text-sm font-bold text-[#1E1B18] truncate ${
                          hasName ? '' : 'tabular-nums w-fit'
                        }`}
                        style={
                          hasName
                            ? undefined
                            : { direction: 'ltr', unicodeBidi: 'bidi-override' }
                        }
                      >
                        {hasName ? customer.name : customer.phoneNumber}
                      </p>
                      {hasName && (
                        <span
                          className="text-xs text-[#6A6156] tabular-nums w-fit"
                          style={{ direction: 'ltr', unicodeBidi: 'bidi-override' }}
                        >
                          {customer.phoneNumber}
                        </span>
                      )}
                    </div>

                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6A6156]">
                      <span className="inline-flex items-center gap-1">
                        <DirectionIcon direction={customer.lastCallDirection} />
                        <span>{formatDateTime(customer.lastCallAt, lang)}</span>
                      </span>
                      <span
                        className="inline-flex items-center rounded-md bg-[#F5EFE6] border border-[#E6DEC9] px-1.5 py-0.5 text-[11px] font-semibold text-[#1E1B18] w-fit"
                        style={{ direction: 'ltr', unicodeBidi: 'bidi-override' }}
                      >
                        {customer.lastSimSlotLabel || activeSimSlot}
                      </span>
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                      <span className="font-semibold text-[#8C5E00] tabular-nums">
                        {customer.callCount}{' '}
                        {lang === 'ar'
                          ? customer.callCount === 1
                            ? 'مكالمة'
                            : t.callsCountSuffix
                          : customer.callCount === 1
                            ? 'appel'
                            : t.callsCountSuffix}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-[#6A6156] tabular-nums">
                        <MessageSquare className="h-3 w-3" />
                        {customer.smsSentCount} {t.smsSentSuffix}
                      </span>
                      {customer.excluded && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#F5EFE6] px-1.5 py-0.5 text-[11px] font-semibold text-[#6A6156]">
                          <BellOff className="h-3 w-3" />
                          {t.excludedTag}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Custom Burger-Phone call button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onQuickCall(customer.phoneNumber, customer.lastSimSlotLabel || activeSimSlot);
                  }}
                  aria-label={`${t.callAction} ${customer.phoneNumber}`}
                  className="shrink-0 h-12 w-12 overflow-hidden rounded-2xl bg-[#FFF6DC] hover:bg-[#FFEBB3] active:scale-95 border border-[#F3D88B] flex items-center justify-center shadow-xs transition-all cursor-pointer"
                >
                  <img
                    src="/assets/aistudio/image_22459825.png"
                    alt={t.callAction}
                    className="h-full w-full object-contain scale-[1.42] mix-blend-multiply select-none"
                  />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Floating Action Button (FAB) — Custom Burger-Phone Dialpad Trigger */}
      <button
        type="button"
        onClick={onOpenDialpad}
        aria-label={t.openDialpad}
        title={t.openDialpad}
        className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] end-4 sm:end-5 z-30 h-13 w-13 min-[380px]:h-14 min-[380px]:w-14 sm:h-15 sm:w-15 overflow-hidden rounded-2xl bg-[#FFFFFF] hover:bg-[#FFF6DC] active:scale-95 shadow-[0_8px_24px_-4px_rgba(30,27,24,0.22)] border-2 border-[#FFB800] flex items-center justify-center transition-all cursor-pointer"
      >
        <img
          src="/assets/aistudio/image_22459825.png"
          alt={t.openDialpad}
          className="h-full w-full object-contain scale-[1.48] mix-blend-multiply select-none"
        />
      </button>
    </div>
  );
}
