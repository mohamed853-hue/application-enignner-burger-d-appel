import { useEffect, useState } from 'react';
import { Delete, X } from 'lucide-react';
import type { Language, SimCardInfo } from '../types';
import type { Translations } from '../utils/i18n';

interface DialpadModalProps {
  lang: Language;
  t: Translations;
  sims: SimCardInfo[];
  defaultSimId: number;
  initialPhoneNumber?: string;
  onClose: () => void;
  onCall: (phoneNumber: string, simSlotLabel: string) => void;
}

const KEYS: { digit: string; sub: string }[] = [
  { digit: '1', sub: '' },
  { digit: '2', sub: 'ABC' },
  { digit: '3', sub: 'DEF' },
  { digit: '4', sub: 'GHI' },
  { digit: '5', sub: 'JKL' },
  { digit: '6', sub: 'MNO' },
  { digit: '7', sub: 'PQRS' },
  { digit: '8', sub: 'TUV' },
  { digit: '9', sub: 'WXYZ' },
  { digit: '*', sub: '' },
  { digit: '0', sub: '+' },
  { digit: '#', sub: '' },
];

export function DialpadModal({
  lang,
  t,
  sims,
  defaultSimId,
  initialPhoneNumber = '',
  onClose,
  onCall,
}: DialpadModalProps) {
  const [digits, setDigits] = useState(initialPhoneNumber);
  const [selectedSimId, setSelectedSimId] = useState<number>(defaultSimId);
  const isRtl = lang === 'ar';

  useEffect(() => {
    setDigits(initialPhoneNumber);
  }, [initialPhoneNumber]);

  const activeSim = sims.find((s) => s.id === selectedSimId) ?? sims[0];

  const handlePress = (val: string) => {
    setDigits((prev) => (prev.length < 18 ? prev + val : prev));
  };

  const handleBackspace = () => {
    setDigits((prev) => prev.slice(0, -1));
  };

  const handleDial = () => {
    const clean = digits.trim();
    if (!clean) return;
    onCall(clean, activeSim?.slotLabel ?? 'SIM 1');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1E1B18]/45 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl bg-[#FFFFFF] border border-[#E6DEC9] shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#F5EFE6] border-b border-[#E6DEC9]">
          <h2 className="text-sm font-bold text-[#1E1B18]">{t.dialpadTitle}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.cancel}
            className="h-8 w-8 rounded-full flex items-center justify-center text-[#6A6156] hover:bg-[#E6DEC9]/60 transition-colors cursor-pointer"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="px-5 pt-5 pb-3 flex items-center justify-between gap-2 border-b border-[#E6DEC9]/70 min-h-[76px]">
          <input
            type="tel"
            value={digits}
            onChange={(e) => setDigits(e.target.value.replace(/[^0-9+*#]/g, '').slice(0, 18))}
            placeholder={t.dialpadEmpty}
            aria-label={t.phoneLabel}
            className="w-full bg-transparent text-center text-2xl sm:text-3xl font-bold tracking-wider text-[#1E1B18] placeholder:text-[#8C8275] placeholder:text-base placeholder:font-normal focus:outline-none tabular-nums"
            style={{ direction: 'ltr', unicodeBidi: 'bidi-override' }}
          />
          {digits.length > 0 && (
            <button
              type="button"
              onClick={handleBackspace}
              aria-label="Effacer"
              className="shrink-0 h-10 w-10 rounded-full flex items-center justify-center text-[#6A6156] hover:bg-[#F5EFE6] active:scale-95 transition-all cursor-pointer"
            >
              <Delete className="h-5 w-5" />
            </button>
          )}
        </div>

        <div className="px-5 pt-3 pb-1 flex items-center justify-center gap-2">
          {sims.map((sim) => {
            const active = sim.id === activeSim?.id;
            return (
              <button
                key={sim.id}
                type="button"
                onClick={() => setSelectedSimId(sim.id)}
                className={`rounded-full px-3 py-1 text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#FFF6DC] border-[#FFB800] text-[#8C5E00]'
                    : 'bg-[#F9F6F0] border-[#E6DEC9] text-[#6A6156] hover:bg-[#F5EFE6]'
                }`}
                style={{ direction: 'ltr', unicodeBidi: 'bidi-override' }}
              >
                {sim.slotLabel}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-3 gap-2.5 px-6 py-4" dir="ltr">
          {KEYS.map(({ digit, sub }) => (
            <button
              key={digit}
              type="button"
              onClick={() => handlePress(digit)}
              className="h-14 rounded-2xl bg-[#F9F6F0] hover:bg-[#F5EFE6] active:bg-[#E6DEC9] active:scale-95 border border-[#E6DEC9]/80 flex flex-col items-center justify-center transition-all cursor-pointer"
            >
              <span className="text-xl font-bold text-[#1E1B18] leading-none">
                {digit}
              </span>
              {sub && (
                <span className="text-[10px] font-semibold tracking-widest text-[#8C8275] mt-0.5 leading-none">
                  {sub}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Custom Burger-Phone Call CTA */}
        <div className="pb-6 pt-1 flex items-center justify-center">
          <button
            type="button"
            disabled={!digits.trim()}
            onClick={handleDial}
            aria-label={t.callAction}
            className="h-16 w-16 overflow-hidden rounded-2xl bg-[#FFF6DC] hover:bg-[#FFEBB3] disabled:opacity-45 border-2 border-[#FFB800] disabled:border-[#E6DEC9] shadow-md flex items-center justify-center active:scale-95 transition-all cursor-pointer disabled:cursor-not-allowed"
          >
            <img
              src="/assets/aistudio/image_22459825.png"
              alt={t.callAction}
              className="h-full w-full object-contain scale-[1.45] mix-blend-multiply select-none"
            />
          </button>
        </div>
      </div>
    </div>
  );
}
