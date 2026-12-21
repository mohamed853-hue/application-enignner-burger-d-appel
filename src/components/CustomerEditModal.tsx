import { useState } from 'react';
import { BellOff, Trash2, User, X } from 'lucide-react';
import type { CustomerRecord, Language } from '../types';
import type { Translations } from '../utils/i18n';

interface CustomerEditModalProps {
  lang: Language;
  t: Translations;
  customer: CustomerRecord;
  onClose: () => void;
  onSave: (id: string, name: string, excluded: boolean) => void;
  onDelete: (id: string) => void;
}

export function CustomerEditModal({
  lang,
  t,
  customer,
  onClose,
  onSave,
  onDelete,
}: CustomerEditModalProps) {
  const [name, setName] = useState(customer.name);
  const [excluded, setExcluded] = useState(customer.excluded);
  const isRtl = lang === 'ar';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(customer.id, name.trim(), excluded);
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
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[#FFFFFF] border border-[#E6DEC9] shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 bg-[#F5EFE6] border-b border-[#E6DEC9]">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-[#FFF6DC] border border-[#F3D88B] flex items-center justify-center">
              <User className="h-4 w-4 text-[#8C5E00]" />
            </div>
            <h2 className="text-sm font-bold text-[#1E1B18]">{t.editCustomer}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.cancel}
            className="h-8 w-8 rounded-full flex items-center justify-center text-[#6A6156] hover:bg-[#E6DEC9]/60 cursor-pointer"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5">
          <div>
            <label className="block text-xs font-semibold text-[#6A6156] mb-1">
              {t.phoneLabel}
            </label>
            <div className="rounded-xl border border-[#E6DEC9] bg-[#F9F6F0] px-3.5 py-2.5">
              <span
                className="text-base font-bold text-[#1E1B18] tabular-nums w-fit inline-block"
                style={{ direction: 'ltr', unicodeBidi: 'bidi-override' }}
              >
                {customer.phoneNumber}
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor="customer-name-input"
              className="block text-xs font-semibold text-[#6A6156] mb-1.5"
            >
              {t.customerNameLabel}
            </label>
            <input
              id="customer-name-input"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.customerNamePlaceholder}
              className="w-full h-11 rounded-xl border border-[#E6DEC9] bg-[#FFFFFF] px-3.5 text-sm text-[#1E1B18] placeholder:text-[#8C8275] focus:border-[#FFB800] focus:outline-none focus:ring-2 focus:ring-[#FFB800]/25"
            />
          </div>

          <div className="flex items-start justify-between gap-4 rounded-2xl border border-[#E6DEC9] bg-[#F9F6F0] p-3.5">
            <div className="flex items-start gap-2.5 min-w-0">
              <BellOff className="h-4.5 w-4.5 text-[#8C5E00] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-[#1E1B18]">
                  {t.excludeToggleLabel}
                </p>
                <p className="text-[11px] text-[#6A6156] mt-0.5 leading-snug">
                  {t.excludeToggleHint}
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              dir="ltr"
              aria-checked={excluded}
              onClick={() => setExcluded((prev) => !prev)}
              className={`relative shrink-0 h-6 w-11 rounded-full transition-colors cursor-pointer ${
                excluded ? 'bg-[#FFB800]' : 'bg-[#D6CCB6]'
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
                  excluded ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                onDelete(customer.id);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-[#B45309] hover:bg-[#FEF3C7] transition-colors cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
              {t.delete}
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-[#E6DEC9] bg-[#FFFFFF] px-4 py-2.5 text-xs font-semibold text-[#1E1B18] hover:bg-[#F5EFE6] cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#FFB800] hover:bg-[#E5A600] px-5 py-2.5 text-xs font-bold text-[#1E1B18] shadow-xs cursor-pointer"
              >
                {t.save}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
