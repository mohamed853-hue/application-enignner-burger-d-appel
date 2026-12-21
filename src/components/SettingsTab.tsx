import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  MessageSquare,
  Power,
  Save,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import type { AppSettings, AndroidPermissions, Language, SimCardInfo } from '../types';
import type { Translations } from '../utils/i18n';
import type { PermissionDefinition } from '../utils/permissionHelpers';
import { buildSmsMessage } from '../utils/smsEngine';
import { ClockWidgetPreview } from './ClockWidgetPreview';
import { PermissionsAccordion } from './PermissionsAccordion';

interface SettingsTabProps {
  lang: Language;
  t: Translations;
  settings: AppSettings;
  permissions: AndroidPermissions;
  sims: SimCardInfo[];
  widgetPinned: boolean;
  onPinWidget: () => void;
  onOpenPermissionSettings: (item: PermissionDefinition | 'all') => void;
  onSaveSettings: (next: AppSettings) => void;
}

export function SettingsTab({
  lang,
  t,
  settings,
  permissions,
  sims,
  widgetPinned,
  onPinWidget,
  onOpenPermissionSettings,
  onSaveSettings,
}: SettingsTabProps) {
  const [draft, setDraft] = useState<AppSettings>(settings);
  const [delayMode, setDelayMode] = useState<'24' | '48' | 'custom'>(
    settings.delayHours === 24
      ? '24'
      : settings.delayHours === 48
        ? '48'
        : 'custom',
  );

  useEffect(() => {
    setDraft(settings);
    setDelayMode(
      settings.delayHours === 24
        ? '24'
        : settings.delayHours === 48
          ? '48'
          : 'custom',
    );
  }, [settings]);

  const sampleName = lang === 'ar' ? 'أمين' : 'Amine';
  const previewNamed = buildSmsMessage(draft, sampleName);
  const previewUnnamed = buildSmsMessage(draft, '');

  const handleToggleAutoSms = () => {
    const next = { ...draft, autoSmsEnabled: !draft.autoSmsEnabled };
    setDraft(next);
    onSaveSettings(next);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(draft);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 pb-24">
      <h2 className="text-lg font-bold text-[#1E1B18]">{t.settingsTitle}</h2>

      {/* Collapsible Permissions Mini-Tab (closed by default, red until all granted) */}
      <PermissionsAccordion
        lang={lang}
        t={t}
        permissions={permissions}
        onRequestOpenSettings={onOpenPermissionSettings}
      />

      {/* MAIN AUTOMATION SWITCH — STRICTLY OFF BY DEFAULT */}
      <section
        className={`rounded-2xl border-2 p-4 sm:p-5 shadow-xs transition-colors ${
          draft.autoSmsEnabled
            ? 'border-[#16A34A] bg-[#F0FDF4]'
            : 'border-[#E6DEC9] bg-[#FFFFFF]'
        }`}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0">
            <div
              className={`shrink-0 h-11 w-11 rounded-xl flex items-center justify-center ${
                draft.autoSmsEnabled
                  ? 'bg-[#DCFCE7] text-[#15803D]'
                  : 'bg-[#F5EFE6] text-[#6A6156]'
              }`}
            >
              <Power className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm sm:text-base font-bold text-[#1E1B18]">
                  {t.autoSmsTitle}
                </h3>
                <span
                  className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-bold tracking-wide ${
                    draft.autoSmsEnabled
                      ? 'bg-[#16A34A] text-white'
                      : 'bg-[#E6DEC9] text-[#1E1B18]'
                  }`}
                >
                  {draft.autoSmsEnabled ? t.autoSmsBadgeOn : t.autoSmsBadgeOff}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-[#6A6156] leading-relaxed">
                {draft.autoSmsEnabled ? t.autoSmsHintOn : t.autoSmsHintOff}
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            dir="ltr"
            aria-checked={draft.autoSmsEnabled}
            aria-label={t.autoSmsTitle}
            onClick={handleToggleAutoSms}
            className={`relative shrink-0 h-7 w-13 rounded-full transition-colors cursor-pointer ${
              draft.autoSmsEnabled ? 'bg-[#16A34A]' : 'bg-[#D6CCB6]'
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white shadow-sm transition-transform ${
                draft.autoSmsEnabled ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </section>

      {/* Active SIM Selector */}
      <section className="rounded-2xl border border-[#E6DEC9] bg-[#FFFFFF] p-4 sm:p-5 shadow-xs space-y-3.5">
        <div className="flex items-center gap-2">
          <Smartphone className="h-4.5 w-4.5 text-[#8C5E00]" />
          <h3 className="text-sm font-bold text-[#1E1B18]">{t.simStatusTitle}</h3>
        </div>

        <label className="block text-xs font-semibold text-[#6A6156]" htmlFor="sim-select">
          {t.simSelectorLabel}
        </label>
        <select
          id="sim-select"
          value={draft.selectedSimId}
          onChange={(e) =>
            setDraft((prev) => ({ ...prev, selectedSimId: Number(e.target.value) }))
          }
          className="w-full h-11 rounded-xl border border-[#E6DEC9] bg-[#F9F6F0] px-3.5 text-sm font-semibold text-[#1E1B18] focus:border-[#FFB800] focus:outline-none focus:ring-2 focus:ring-[#FFB800]/25"
        >
          {sims.map((sim) => (
            <option key={sim.id} value={sim.id}>
              {sim.slotLabel} — {sim.carrierName}
            </option>
          ))}
        </select>
      </section>

      {/* Editable Bilingual SMS Template */}
      <section className="rounded-2xl border border-[#E6DEC9] bg-[#FFFFFF] p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4.5 w-4.5 text-[#8C5E00]" />
          <h3 className="text-sm font-bold text-[#1E1B18]">{t.templateTitle}</h3>
        </div>

        <div>
          <textarea
            rows={4}
            value={draft.messageTemplate}
            onChange={(e) =>
              setDraft((prev) => ({ ...prev, messageTemplate: e.target.value }))
            }
            className="w-full rounded-xl border border-[#E6DEC9] bg-[#F9F6F0] p-3.5 text-sm text-[#1E1B18] leading-relaxed focus:border-[#FFB800] focus:outline-none focus:ring-2 focus:ring-[#FFB800]/25"
          />
          <p className="mt-1.5 text-[11px] text-[#6A6156]">{t.templateHint}</p>
        </div>

        <div className="flex items-start justify-between gap-4 rounded-xl border border-[#E6DEC9] bg-[#F9F6F0] p-3.5">
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#1E1B18] leading-snug">
              {t.appendNameTitle}
            </p>
            <p className="mt-1 text-[11px] text-[#6A6156]">{t.appendNameHint}</p>
          </div>
          <button
            type="button"
            role="switch"
            dir="ltr"
            aria-checked={draft.appendNameEnabled}
            onClick={() =>
              setDraft((prev) => ({ ...prev, appendNameEnabled: !prev.appendNameEnabled }))
            }
            className={`relative shrink-0 h-6 w-11 rounded-full transition-colors cursor-pointer ${
              draft.appendNameEnabled ? 'bg-[#FFB800]' : 'bg-[#D6CCB6]'
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
                draft.appendNameEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-xl border border-[#E6DEC9] bg-[#FFFFFF] p-3">
            <p className="text-[11px] font-bold text-[#8C5E00] mb-1">
              {t.previewWithName}
            </p>
            <p className="text-xs text-[#1E1B18] leading-relaxed break-words">
              {previewNamed || '—'}
            </p>
          </div>
          <div className="rounded-xl border border-[#E6DEC9] bg-[#FFFFFF] p-3">
            <p className="text-[11px] font-bold text-[#6A6156] mb-1">
              {t.previewWithoutName}
            </p>
            <p className="text-xs text-[#1E1B18] leading-relaxed break-words">
              {previewUnnamed || '—'}
            </p>
          </div>
        </div>
      </section>

      {/* Timing, Batch Limit & Anti-Spam Cooldown */}
      <section className="rounded-2xl border border-[#E6DEC9] bg-[#FFFFFF] p-4 sm:p-5 shadow-xs space-y-5">
        <div className="flex items-center gap-2">
          <Clock className="h-4.5 w-4.5 text-[#8C5E00]" />
          <h3 className="text-sm font-bold text-[#1E1B18]">{t.automationTitle}</h3>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold text-[#6A6156]">
            {t.delayHoursLabel}
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: '24', label: '24h', hours: 24 },
                { id: '48', label: '48h', hours: 48 },
                { id: 'custom', label: lang === 'ar' ? 'مخصص' : 'Autre', hours: draft.delayHours },
              ] as const
            ).map((opt) => {
              const active = delayMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setDelayMode(opt.id);
                    if (opt.id !== 'custom') {
                      setDraft((prev) => ({ ...prev, delayHours: opt.hours }));
                    }
                  }}
                  className={`h-10 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#FFF6DC] border-[#FFB800] text-[#8C5E00]'
                      : 'bg-[#F9F6F0] border-[#E6DEC9] text-[#6A6156] hover:bg-[#F5EFE6]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
          {delayMode === 'custom' && (
            <div className="pt-1 flex items-center gap-2">
              <input
                type="number"
                min={1}
                max={720}
                value={draft.delayHours}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    delayHours: Math.max(1, Number(e.target.value) || 1),
                  }))
                }
                className="w-28 h-10 rounded-xl border border-[#E6DEC9] bg-[#F9F6F0] px-3 text-sm font-bold text-[#1E1B18] tabular-nums focus:border-[#FFB800] focus:outline-none"
              />
              <span className="text-xs text-[#6A6156]">{t.customHoursLabel}</span>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label htmlFor="batch-limit" className="text-xs font-semibold text-[#6A6156]">
              {t.batchLimitLabel}
            </label>
            <span className="rounded-lg bg-[#FFF6DC] border border-[#F3D88B] px-2.5 py-0.5 text-xs font-bold text-[#8C5E00] tabular-nums">
              {draft.batchLimit}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <input
              id="batch-limit"
              type="range"
              min={5}
              max={100}
              step={5}
              value={draft.batchLimit}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, batchLimit: Number(e.target.value) }))
              }
              className="flex-1 accent-[#FFB800]"
            />
            <div className="flex items-center gap-1">
              {[10, 20, 50].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setDraft((prev) => ({ ...prev, batchLimit: preset }))}
                  className={`rounded-lg px-2 py-1 text-[11px] font-bold border cursor-pointer ${
                    draft.batchLimit === preset
                      ? 'bg-[#FFB800] border-[#FFB800] text-[#1E1B18]'
                      : 'bg-[#F9F6F0] border-[#E6DEC9] text-[#6A6156]'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="cooldown-days"
            className="flex items-center gap-1.5 text-xs font-semibold text-[#6A6156]"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#15803D]" />
            <span>{t.cooldownDaysLabel}</span>
          </label>
          <div className="flex items-center gap-2.5">
            <input
              id="cooldown-days"
              type="number"
              min={0}
              max={90}
              value={draft.cooldownDays}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  cooldownDays: Math.max(0, Number(e.target.value) || 0),
                }))
              }
              className="w-24 h-10 rounded-xl border border-[#E6DEC9] bg-[#F9F6F0] px-3 text-sm font-bold text-[#1E1B18] tabular-nums focus:border-[#FFB800] focus:outline-none"
            />
            <span className="text-xs font-medium text-[#6A6156]">{t.daysSuffix}</span>
          </div>
        </div>
      </section>

      {/* Home Screen Digital Clock Widget Preview & Pin Action */}
      <section className="rounded-2xl border border-[#E6DEC9] bg-[#FFFFFF] p-4 sm:p-5 shadow-xs space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Clock className="h-4.5 w-4.5 text-[#8C5E00]" />
            <h3 className="text-sm font-bold text-[#1E1B18]">{t.widgetSectionTitle}</h3>
          </div>
          {widgetPinned && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] border border-[#BBF7D0] px-2.5 py-0.5 text-[11px] font-bold text-[#15803D]">
              <CheckCircle2 className="h-3 w-3" />
              {t.widgetPinnedBadge}
            </span>
          )}
        </div>

        <ClockWidgetPreview lang={lang} />

        <p className="text-xs text-[#6A6156] leading-relaxed">{t.widgetSectionDesc}</p>

        {!widgetPinned && (
          <button
            type="button"
            onClick={onPinWidget}
            className="w-full h-11 rounded-xl border border-[#FFB800] bg-[#FFF6DC] hover:bg-[#FFEBB3] text-[#8C5E00] font-bold text-xs transition-colors cursor-pointer"
          >
            {t.widgetPinAction}
          </button>
        )}
      </section>

      <button
        type="submit"
        className="w-full h-12 rounded-2xl bg-[#FFB800] hover:bg-[#E5A600] active:scale-[0.99] text-[#1E1B18] font-bold text-sm flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
      >
        <Save className="h-4.5 w-4.5" />
        <span>{t.saveSettings}</span>
      </button>
    </form>
  );
}
