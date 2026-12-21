import { useEffect, useState } from 'react';
import type { Language } from '../types';
import { formatClockForMode } from '../utils/clockHelpers';
import {
  FlyingBurgerSvg,
  FlyingFriesSvg,
  FlyingSandwichSvg,
  FlyingSodaSvg,
} from './FlyingFoodIllustrations';

interface IdleAmbientOverlayProps {
  lang: Language;
  callsToday: number;
  onDismiss: () => void;
}

export function IdleAmbientOverlay({
  lang,
  callsToday,
  onDismiss,
}: IdleAmbientOverlayProps) {
  const [now, setNow] = useState(() => new Date());
  const [clockMode, setClockMode] = useState<Language>(lang);

  // Sync immediately when app language toggles
  useEffect(() => {
    setClockMode(lang);
  }, [lang]);

  // Real phone local time (updates every second)
  useEffect(() => {
    const tickId = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(tickId);
  }, []);

  // Alternate clock cleanly between French (11h10) and Arabic (١١:١٠) every 5 seconds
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
      role="presentation"
      onClick={onDismiss}
      onTouchStart={onDismiss}
      className="eb-idle-fade fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#F9F6F0]/93 backdrop-blur-xl px-5 py-8 cursor-pointer select-none"
    >
      {/* Flowing golden-amber breathing gradient orbs */}
      <div className="pointer-events-none eb-hero-orb-a absolute -top-20 -start-16 h-72 w-72 sm:h-96 sm:w-96 rounded-full bg-[#FFB800]/28 blur-3xl" />
      <div className="pointer-events-none eb-hero-orb-b absolute -bottom-24 -end-16 h-80 w-80 sm:h-[26rem] sm:w-[26rem] rounded-full bg-[#FF9E00]/22 blur-3xl" />
      <div className="pointer-events-none eb-wave-ribbon absolute bottom-0 inset-x-0 h-32 sm:h-40 bg-gradient-to-t from-[#FFB800]/22 via-[#FFE28A]/14 to-transparent rounded-t-[100%]" />

      {/* Background flying burgers, sandwiches, fries & soda around the screen */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden max-w-4xl mx-auto">
        {/* Top-left Flying Burger */}
        <div className="eb-fly-burger absolute top-[12%] start-[5%] sm:start-[12%] h-14 w-14 min-[380px]:h-16 min-[380px]:w-16 sm:h-20 sm:w-20 drop-shadow-[0_10px_18px_rgba(30,27,24,0.16)]">
          <FlyingBurgerSvg className="h-full w-full" />
        </div>

        {/* Top-right Flying Submarine Sandwich */}
        <div className="eb-fly-sandwich absolute top-[15%] end-[4%] sm:end-[11%] h-13 w-16 min-[380px]:h-15 min-[380px]:w-19 sm:h-18 sm:w-24 drop-shadow-[0_10px_18px_rgba(30,27,24,0.16)]">
          <FlyingSandwichSvg className="h-full w-full" />
        </div>

        {/* Bottom-left Flying Golden Fries */}
        <div className="eb-fly-fries absolute bottom-[18%] start-[6%] sm:start-[14%] h-14 w-13 min-[380px]:h-16 min-[380px]:w-15 sm:h-20 sm:w-18 drop-shadow-[0_10px_18px_rgba(30,27,24,0.16)]">
          <FlyingFriesSvg className="h-full w-full" />
        </div>

        {/* Bottom-right Flying Soda Cup */}
        <div className="eb-fly-soda absolute bottom-[15%] end-[6%] sm:end-[14%] h-14 w-12 min-[380px]:h-16 min-[380px]:w-14 sm:h-20 sm:w-17 drop-shadow-[0_10px_18px_rgba(30,27,24,0.16)]">
          <FlyingSodaSvg className="h-full w-full" />
        </div>

        {/* Extra smaller floating mini burger on wide screens */}
        <div className="hidden sm:block eb-fly-sandwich absolute top-[48%] start-[8%] h-12 w-12 opacity-85 drop-shadow-[0_8px_14px_rgba(30,27,24,0.12)]">
          <FlyingBurgerSvg className="h-full w-full" />
        </div>

        {/* Extra smaller floating mini sandwich on wide screens */}
        <div className="hidden sm:block eb-fly-burger absolute top-[46%] end-[8%] h-11 w-14 opacity-85 drop-shadow-[0_8px_14px_rgba(30,27,24,0.12)]">
          <FlyingSandwichSvg className="h-full w-full" />
        </div>
      </div>

      {/* Center floating Engineer Burger mascot + alternating 5s FR/AR clock */}
      <div className="relative flex flex-col items-center text-center max-w-sm w-full">
        <div className="relative h-32 w-32 min-[380px]:h-40 min-[380px]:w-40 sm:h-46 sm:w-46 flex items-center justify-center eb-mascot-float">
          <div className="h-full w-full rounded-full bg-[#FFFFFF] border-2 border-[#FFB800]/75 shadow-[0_14px_40px_-8px_rgba(255,184,0,0.45)] p-2 flex items-center justify-center overflow-hidden">
            <img
              src="/assets/aistudio/image_7a7d1aca.png"
              alt="Engineer Burger"
              className="h-full w-full object-contain scale-[1.12]"
            />
          </div>
          <div className="eb-mini-bob absolute -bottom-1 -end-1 h-11 w-11 min-[380px]:h-13 min-[380px]:w-13 overflow-hidden rounded-2xl border-2 border-[#FFB800] bg-[#FFFFFF] shadow-lg flex items-center justify-center">
            <img
              src="/assets/aistudio/image_22459825.png"
              alt=""
              className="h-full w-full object-contain scale-[1.48]"
            />
          </div>
        </div>

        {/* Alternating 5-second live phone clock (FR 11h10 ↔ AR ١١:١٠) */}
        <div
          key={clockMode}
          className="eb-clock-swap mt-6 flex flex-col items-center"
        >
          <p
            dir="ltr"
            className={`text-5xl min-[380px]:text-6xl sm:text-7xl font-extrabold tracking-tight text-[#1E1B18] tabular-nums leading-none ${
              clockMode === 'fr' ? 'font-mono' : ''
            }`}
          >
            {primary.timeText}
          </p>
          <p
            dir={clockMode === 'ar' ? 'rtl' : 'ltr'}
            className="mt-2 text-xs sm:text-sm font-bold text-[#8C5E00] capitalize"
          >
            {primary.dateText}
          </p>
        </div>

        {/* Companion opposite-language clock right below so both stay legible */}
        <p
          dir="ltr"
          className="mt-2 text-sm font-bold text-[#6A6156] tabular-nums"
        >
          {secondary.timeText}
        </p>

        {/* Subtle active mode indicator pill */}
        <div className="mt-5 rounded-full p-[1.5px] eb-hero-glow-border shadow-sm">
          <div
            dir={clockMode === 'ar' ? 'rtl' : 'ltr'}
            className="rounded-full bg-[#FFFFFF]/92 px-4 sm:px-5 py-2 flex items-center gap-2 text-xs sm:text-sm font-bold text-[#1E1B18]"
          >
            <span className="inline-block h-2 w-2 rounded-full bg-[#FFB800]" />
            <span className="tabular-nums">
              {clockMode === 'ar'
                ? `${callsToday.toString().replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)])}`
                : callsToday}
            </span>
            <span className="text-[#6A6156]">
              {clockMode === 'ar'
                ? callsToday === 1
                  ? 'مكالمة اليوم'
                  : 'مكالمات اليوم'
                : callsToday === 1
                  ? "appel aujourd'hui"
                  : "appels aujourd'hui"}
            </span>
          </div>
        </div>

        <p
          dir={clockMode === 'ar' ? 'rtl' : 'ltr'}
          className="mt-6 text-[11px] font-medium text-[#8C8275]"
        >
          {clockMode === 'ar' ? 'المس الشاشة للمتابعة' : "Touchez l'écran pour reprendre"}
        </p>
      </div>
    </div>
  );
}
