import { useState } from 'react';
import {
  Bell,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  History,
  MessageSquare,
  Phone,
  PhoneCall,
  PhoneIncoming,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import type { AndroidPermissions, Language } from '../types';
import type { Translations } from '../utils/i18n';
import {
  ANDROID_PERMISSION_ITEMS,
  type PermissionDefinition,
  type PermissionKey,
  summarizePermissions,
} from '../utils/permissionHelpers';

interface PermissionsAccordionProps {
  lang: Language;
  t: Translations;
  permissions: AndroidPermissions;
  onRequestOpenSettings: (item: PermissionDefinition | 'all') => void;
}

const PERMISSION_ICONS: Record<PermissionKey, typeof Phone> = {
  defaultDialer: PhoneCall,
  readCallLog: History,
  readPhoneState: Smartphone,
  callPhone: Phone,
  answerPhoneCalls: PhoneIncoming,
  sendSms: MessageSquare,
  postNotifications: Bell,
};

export function PermissionsAccordion({
  lang,
  t,
  permissions,
  onRequestOpenSettings,
}: PermissionsAccordionProps) {
  // Fermé par défaut comme demandé
  const [isOpen, setIsOpen] = useState(false);
  const [lastRedirectTarget, setLastRedirectTarget] = useState<string | null>(null);

  const summary = summarizePermissions(permissions);
  const allOk = summary.allGranted;

  const handleOpenItem = (item: PermissionDefinition) => {
    const path = lang === 'ar' ? item.settingsPathAr : item.settingsPathFr;
    setLastRedirectTarget(path);
    onRequestOpenSettings(item);
  };

  const handleOpenAll = () => {
    const path =
      lang === 'ar'
        ? 'الإعدادات ← التطبيقات ← المهندس برغر ← الأذونات'
        : 'Paramètres → Applications → Engineer Burger → Autorisations';
    setLastRedirectTarget(path);
    onRequestOpenSettings('all');
  };

  return (
    <section
      className={`rounded-2xl border-2 overflow-hidden shadow-xs transition-colors ${
        allOk
          ? 'border-[#16A34A] bg-[#F0FDF4]'
          : 'border-[#DC2626] bg-[#FEF2F2]'
      }`}
    >
      {/* Bouton mini-onglet fermé par défaut : rouge tant que tout n'est pas autorisé, vert sinon */}
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls="permissions-panel"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full p-4 flex items-center justify-between gap-3 text-start cursor-pointer transition-colors ${
          allOk ? 'hover:bg-[#DCFCE7]/60' : 'hover:bg-[#FEE2E2]/70'
        }`}
      >
        <div className="flex items-start gap-3 min-w-0">
          <div
            className={`shrink-0 h-11 w-11 rounded-xl flex items-center justify-center ${
              allOk
                ? 'bg-[#DCFCE7] text-[#15803D]'
                : 'bg-[#FEE2E2] text-[#DC2626]'
            }`}
          >
            {allOk ? (
              <ShieldCheck className="h-5 w-5" />
            ) : (
              <ShieldAlert className="h-5 w-5" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3
                className={`text-sm sm:text-base font-bold leading-tight ${
                  allOk ? 'text-[#14532D]' : 'text-[#991B1B]'
                }`}
              >
                {t.permsSectionTitle}
              </h3>
              <span
                dir="ltr"
                className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-bold tabular-nums text-white ${
                  allOk ? 'bg-[#16A34A]' : 'bg-[#DC2626]'
                }`}
              >
                {summary.grantedCount}/{summary.totalCount}
              </span>
            </div>
            <p
              className={`mt-1 text-xs leading-relaxed ${
                allOk ? 'text-[#166534]' : 'text-[#B91C1C]'
              }`}
            >
              {allOk ? t.permsSectionHintAllOk : t.permsSectionHintMissing}
            </p>
          </div>
        </div>

        <ChevronDown
          className={`shrink-0 h-5 w-5 transition-transform duration-200 ${
            allOk ? 'text-[#15803D]' : 'text-[#DC2626]'
          } ${isOpen ? 'rotate-180' : 'rotate-0'}`}
        />
      </button>

      {/* Liste dépliable de toutes les autorisations */}
      {isOpen && (
        <div
          id="permissions-panel"
          className={`border-t px-3.5 sm:px-4 py-3.5 space-y-2.5 bg-[#FFFFFF] ${
            allOk ? 'border-[#BBF7D0]' : 'border-[#FECACA]'
          }`}
        >
          {ANDROID_PERMISSION_ITEMS.map((item) => {
            const granted = permissions[item.key] === true;
            const Icon = PERMISSION_ICONS[item.key];
            const label = lang === 'ar' ? item.labelAr : item.labelFr;
            const desc = lang === 'ar' ? item.descAr : item.descFr;

            return (
              <div
                key={item.key}
                className={`rounded-xl border p-3 flex flex-col min-[380px]:flex-row min-[380px]:items-center justify-between gap-2.5 transition-colors ${
                  granted
                    ? 'border-[#BBF7D0] bg-[#F0FDF4]'
                    : 'border-[#FECACA] bg-[#FEF2F2]/70'
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <div
                    className={`shrink-0 mt-0.5 h-8 w-8 rounded-lg flex items-center justify-center ${
                      granted
                        ? 'bg-[#DCFCE7] text-[#15803D]'
                        : 'bg-[#FEE2E2] text-[#DC2626]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-[#1E1B18] leading-snug">
                      {label}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#6A6156] leading-snug">
                      {desc}
                    </p>
                  </div>
                </div>

                {granted ? (
                  <span className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#16A34A] px-3 py-1.5 text-[11px] font-bold text-white min-w-[96px]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {t.permsStatusGranted}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleOpenItem(item)}
                    aria-label={`${t.permsActionOpenSettings} — ${label}`}
                    className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] active:scale-[0.98] px-3 py-1.5 text-[11px] font-bold text-white shadow-xs transition-all cursor-pointer min-w-[96px]"
                  >
                    <span>{t.permsActionOpenSettings}</span>
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </button>
                )}
              </div>
            );
          })}

          {!allOk && (
            <button
              type="button"
              onClick={handleOpenAll}
              className="w-full mt-1 h-10 rounded-xl border border-[#DC2626] bg-[#DC2626] hover:bg-[#B91C1C] active:scale-[0.99] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>{t.permsOpenAllSettingsBtn}</span>
            </button>
          )}

          {/* Confirmation honnête (aucune fausse autorisation simulée) */}
          {lastRedirectTarget && !allOk && (
            <div
              role="status"
              className="rounded-xl border border-[#F3D88B] bg-[#FFF6DC] p-3 text-[11px] text-[#1E1B18] leading-relaxed"
            >
              <p className="font-bold text-[#8C5E00]">{t.permsWebNoticePrefix}</p>
              <p className="mt-1 font-semibold">{lastRedirectTarget}</p>
              <p className="mt-1 text-[#6A6156]">{t.permsWebNoticeSuffix}</p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
