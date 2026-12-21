import { useEffect, useState } from 'react';
import type { Language } from '../types';
import { formatClockForMode } from '../utils/clockHelpers';

interface ClockWidgetPreviewProps {
  lang: Language;
  onTap?: () => void;
}

export function ClockWidgetPreview({ lang, onTap }: ClockWidgetPreviewProps) {
  const [now, setNow] = useState(() => new Date());
  const [clockMode, setClockMode] = useState<Language>(lang);

  useEffect(() => {
    setClockMode(lang);
  }, [lang]);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const swapId = window.setInterval(() => {
      setClockMode((prev) => (prev === 'fr' ? 'ar' : 'fr'));
    }, 5000);
    return () => window.clearInterval(swapId);
  }, []);

  const primary = formatClockForMode(now, clockMode);
  const secondary = formatClockForMode(now, clockMode === 'fr' ? 'ar' : 'fr');

  return (
    <div
      role={onTap ? 'button' : undefined}
      tabIndex={onTap ? 0 : undefined}
      onClick={onTap}
      onKeyDown={(e) => {
        if (onTap && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onTap();
        }
      }}
      dir="ltr"
      className={`relative overflow-hidden rounded-3xl border border-[#FFB800]/55 bg-gradient-to-br from-[#231F1B] via-[#1E1B18] to-[#2C251C] p-4 text-[#F9F6F0] shadow-lg ${
        onTap ? 'cursor-pointer active:scale-[0.99] transition-transform' : ''
      }`}
    >
      <div className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-[#FFB800]/20 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-10 -left-8 h-24 w-24 rounded-full bg-[#FFD166]/12 blur-2xl" />

      <div className="relative flex items-center justify-between gap-3">
        {/* Live phone clock alternating every 5s FR ↔ AR */}
        <div className="min-w-0">
          <div key={clockMode} className="eb-clock-swap flex items-baseline gap-1.5">
            <span
              className={`text-3xl sm:text-4xl font-extrabold text-[#FFFFFF] tabular-nums leading-none ${
                clockMode === 'fr' ? 'font-mono tracking-tight' : ''
              }`}
            >
              {primary.timeText}
            </span>
            <span className="text-xs font-bold text-[#FFB800] tabular-nums leading-none">
              {primary.secondsText}
            </span>
          </div>
          <div className="mt-1.5 flex items-center gap-2">
            <span
              dir={primary.mode === 'ar' ? 'rtl' : 'ltr'}
              className="text-[11px] font-semibold uppercase tracking-wider text-[#E6DEC9]"
            >
              {primary.shortDateText}
            </span>
            <span
              dir="ltr"
              className="text-[11px] font-bold text-[#FFB800]/90 tabular-nums"
            >
              {secondary.timeText}
            </span>
          </div>
        </div>

        {/* Engineer Burger Mascot + Bilingual Name */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="text-right">
            <p className="text-xs font-extrabold text-[#FFB800] leading-tight">
              Engineer Burger
            </p>
            <p className="text-[11px] font-bold text-[#F9F6F0]/90 leading-tight mt-0.5">
              المهندس برغر
            </p>
          </div>
          <div className="h-12 w-12 rounded-2xl bg-[#F9F6F0] p-1 border border-[#FFB800]/60 shadow-xs shrink-0 flex items-center justify-center">
            <img
              src="/assets/aistudio/image_7a7d1aca.png"
              alt="Engineer Burger"
              className="h-full w-full object-contain mix-blend-multiply select-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
