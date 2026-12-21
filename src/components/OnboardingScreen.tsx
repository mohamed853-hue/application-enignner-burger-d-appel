import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Globe,
  MessageSquare,
  Phone,
} from 'lucide-react';
import type { Language } from '../types';
import type { Translations } from '../utils/i18n';
import { ClockWidgetPreview } from './ClockWidgetPreview';

interface OnboardingScreenProps {
  lang: Language;
  t: Translations;
  onToggleLanguage: () => void;
  onPinWidget: () => void;
  onFinish: () => void;
}

type PromptStep = 'idle' | 'runtime' | 'dialer' | 'widget';

export function OnboardingScreen({
  lang,
  t,
  onToggleLanguage,
  onPinWidget,
  onFinish,
}: OnboardingScreenProps) {
  const [step, setStep] = useState<PromptStep>('idle');
  const isRtl = lang === 'ar';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const handleStartSequence = () => {
    setStep('runtime');
  };

  // Aucune fausse autorisation n'est simulée dans le navigateur :
  // sur Android réel, la boîte de dialogue système officielle est déclenchée ici.
  const handleRuntimeDecision = () => {
    setStep('dialer');
  };

  const handleDialerDecision = () => {
    setStep('widget');
  };

  const handleWidgetDecision = (pin: boolean) => {
    if (pin) {
      onPinWidget();
    }
    setStep('idle');
    onFinish();
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="min-h-[100dvh] bg-[#F9F6F0] text-[#1E1B18] flex flex-col relative overflow-x-hidden overflow-y-auto"
    >
      {/* Subtle warm ambient glow behind mascot */}
      <div className="pointer-events-none absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 h-64 w-64 sm:h-80 sm:w-80 rounded-full bg-[#FFB800]/16 blur-3xl" />

      {/* Minimal language toggle */}
      <header className="relative z-10 px-4 sm:px-5 pt-[max(1rem,env(safe-area-inset-top))] flex items-center justify-end max-w-xl mx-auto w-full">
        <button
          type="button"
          onClick={onToggleLanguage}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#E6DEC9] bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-semibold text-[#1E1B18] shadow-xs hover:bg-[#F5EFE6] transition-colors cursor-pointer"
        >
          <Globe className="h-3.5 w-3.5 text-[#8C5E00]" />
          <span>{lang === 'fr' ? 'العربية' : 'Français'}</span>
        </button>
      </header>

      {/* Clean, minimalist welcome content */}
      <main className="flex-1 px-4 sm:px-6 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-4 max-w-xl mx-auto w-full flex flex-col items-center justify-center text-center">
        <div className="h-32 w-32 min-[380px]:h-40 min-[380px]:w-40 sm:h-52 sm:w-52 flex items-center justify-center mb-4 sm:mb-5">
          <img
            src="/assets/aistudio/image_7a7d1aca.png"
            alt="Engineer Burger"
            className="h-full w-full object-contain mix-blend-multiply select-none"
          />
        </div>

        <h1 className="text-[20px] min-[380px]:text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1E1B18] leading-snug">
          Bienvenue chez Engineer Burger
        </h1>
        <p className="mt-1.5 text-lg min-[380px]:text-xl sm:text-2xl font-bold text-[#8C5E00] leading-snug">
          مرحباً بكم في المهندس برغر
        </p>

        <button
          type="button"
          onClick={handleStartSequence}
          className="mt-8 sm:mt-10 w-full max-w-md min-h-13 py-3 rounded-2xl bg-[#FFB800] hover:bg-[#E5A600] active:scale-[0.99] text-[#1E1B18] font-bold text-[13px] min-[380px]:text-sm sm:text-base flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer px-3 sm:px-4"
        >
          <span className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 leading-tight">
            <span dir="ltr">Accéder à l&apos;application</span>
            <span className="opacity-45 hidden min-[340px]:inline">|</span>
            <span dir="rtl">الدخول إلى التطبيق</span>
          </span>
          <ArrowIcon className="h-4 w-4 sm:h-4.5 sm:w-4.5 shrink-0" />
        </button>
      </main>

      {/* Sequential Native-Style Dialog 1: Calls, SIM & SMS Permissions */}
      {step === 'runtime' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E1B18]/45 backdrop-blur-[2px] p-4">
          <div
            dir={isRtl ? 'rtl' : 'ltr'}
            className="w-full max-w-sm rounded-3xl bg-[#FFFFFF] border border-[#E6DEC9] shadow-2xl p-6 text-center space-y-4"
          >
            <div className="mx-auto h-13 w-13 rounded-2xl bg-[#FFF6DC] border border-[#F3D88B] flex items-center justify-center gap-1">
              <Phone className="h-5 w-5 text-[#8C5E00]" />
              <MessageSquare className="h-4.5 w-4.5 text-[#8C5E00]" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#1E1B18]">
                {t.seqStep1Title}
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-[#6A6156] leading-relaxed">
                {t.seqStep1Desc}
              </p>
            </div>
            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                onClick={handleRuntimeDecision}
                className="w-full h-11 rounded-xl bg-[#FFB800] hover:bg-[#E5A600] text-[#1E1B18] font-bold text-sm cursor-pointer transition-colors"
              >
                {t.seqStep1Allow}
              </button>
              <button
                type="button"
                onClick={handleRuntimeDecision}
                className="w-full h-10 rounded-xl bg-[#F5EFE6] hover:bg-[#E6DEC9] text-[#6A6156] font-semibold text-xs cursor-pointer transition-colors"
              >
                {t.seqSkip}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sequential Native-Style Dialog 2: Default Phone/Dialer with Burger-Phone Icon */}
      {step === 'dialer' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E1B18]/45 backdrop-blur-[2px] p-4">
          <div
            dir={isRtl ? 'rtl' : 'ltr'}
            className="w-full max-w-sm rounded-3xl bg-[#FFFFFF] border border-[#E6DEC9] shadow-2xl p-6 text-center space-y-4"
          >
            <div className="mx-auto h-18 w-18 overflow-hidden rounded-2xl flex items-center justify-center">
              <img
                src="/assets/aistudio/image_22459825.png"
                alt="Engineer Burger Phone"
                className="h-full w-full object-contain scale-[1.45] mix-blend-multiply select-none"
              />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#1E1B18]">
                {t.seqStep2Title}
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-[#6A6156] leading-relaxed">
                {t.seqStep2Desc}
              </p>
            </div>
            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                onClick={handleDialerDecision}
                className="w-full h-11 rounded-xl bg-[#FFB800] hover:bg-[#E5A600] text-[#1E1B18] font-bold text-sm cursor-pointer transition-colors"
              >
                {t.seqStep2Allow}
              </button>
              <button
                type="button"
                onClick={handleDialerDecision}
                className="w-full h-10 rounded-xl bg-[#F5EFE6] hover:bg-[#E6DEC9] text-[#6A6156] font-semibold text-xs cursor-pointer transition-colors"
              >
                {t.seqSkip}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sequential Native-Style Dialog 3: Pin Engineer Burger Clock Widget */}
      {step === 'widget' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E1B18]/45 backdrop-blur-[2px] p-4">
          <div
            dir={isRtl ? 'rtl' : 'ltr'}
            className="w-full max-w-sm rounded-3xl bg-[#FFFFFF] border border-[#E6DEC9] shadow-2xl p-6 text-center space-y-4"
          >
            <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-[#8C5E00]">
              <Clock className="h-4 w-4" />
              <span>{t.seqStep3Title}</span>
            </div>
            <ClockWidgetPreview lang={lang} />
            <p className="text-xs sm:text-sm text-[#6A6156] leading-relaxed">
              {t.seqStep3Desc}
            </p>
            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleWidgetDecision(true)}
                className="w-full h-11 rounded-xl bg-[#FFB800] hover:bg-[#E5A600] text-[#1E1B18] font-bold text-sm cursor-pointer transition-colors"
              >
                {t.seqStep3Allow}
              </button>
              <button
                type="button"
                onClick={() => handleWidgetDecision(false)}
                className="w-full h-10 rounded-xl bg-[#F5EFE6] hover:bg-[#E6DEC9] text-[#6A6156] font-semibold text-xs cursor-pointer transition-colors"
              >
                {t.seqSkip}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
