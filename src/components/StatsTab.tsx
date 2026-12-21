import {
  BarChart3,
  Download,
  FileText,
  MessageSquare,
  Phone,
  Smartphone,
  Trophy,
  Users,
} from 'lucide-react';
import type { AnalyticsSummary, Language, SmsLogEntry } from '../types';
import type { Translations } from '../utils/i18n';
import { formatDateTime } from '../utils/smsEngine';

interface StatsTabProps {
  lang: Language;
  t: Translations;
  analytics: AnalyticsSummary;
  smsLogs: SmsLogEntry[];
  onOpenPdf: () => void;
  onExportCsv: () => void;
}

export function StatsTab({
  lang,
  t,
  analytics,
  smsLogs,
  onOpenPdf,
  onExportCsv,
}: StatsTabProps) {
  const maxPeak = Math.max(1, ...analytics.peakHours.map((p) => p.count));
  const hasCalls = analytics.totalCalls > 0;
  const recentLogs = [...smsLogs].sort(
    (a, b) => new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime(),
  );

  return (
    <div className="space-y-5 pb-24">
      {/* Header + Export buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-[#1E1B18]">{t.statsTitle}</h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6DEC9] bg-[#FFFFFF] hover:bg-[#F5EFE6] px-3.5 py-2 text-xs font-semibold text-[#1E1B18] shadow-xs transition-colors cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-[#8C5E00]" />
            <span>{t.exportCsv}</span>
          </button>
          <button
            type="button"
            onClick={onOpenPdf}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFB800] hover:bg-[#E5A600] px-3.5 py-2 text-xs font-bold text-[#1E1B18] shadow-xs transition-colors cursor-pointer"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>{t.exportPdf}</span>
          </button>
        </div>
      </div>

      {/* Real KPI Row */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <div className="rounded-2xl border border-[#E6DEC9] bg-[#FFFFFF] p-2.5 min-[380px]:p-3.5 sm:p-4 shadow-xs min-w-0">
          <div className="flex items-center gap-1 sm:gap-1.5 text-[#6A6156] mb-1">
            <Phone className="h-3.5 w-3.5 shrink-0 text-[#8C5E00]" />
            <span className="text-[10px] min-[380px]:text-[11px] font-semibold truncate">{t.kpiTotalCalls}</span>
          </div>
          <p className="text-xl min-[380px]:text-2xl sm:text-3xl font-extrabold text-[#1E1B18] tabular-nums">
            {analytics.totalCalls}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E6DEC9] bg-[#FFFFFF] p-2.5 min-[380px]:p-3.5 sm:p-4 shadow-xs min-w-0">
          <div className="flex items-center gap-1 sm:gap-1.5 text-[#6A6156] mb-1">
            <MessageSquare className="h-3.5 w-3.5 shrink-0 text-[#15803D]" />
            <span className="text-[10px] min-[380px]:text-[11px] font-semibold truncate">{t.kpiTotalSms}</span>
          </div>
          <p className="text-xl min-[380px]:text-2xl sm:text-3xl font-extrabold text-[#1E1B18] tabular-nums">
            {analytics.totalSmsSent}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E6DEC9] bg-[#FFFFFF] p-2.5 min-[380px]:p-3.5 sm:p-4 shadow-xs min-w-0">
          <div className="flex items-center gap-1 sm:gap-1.5 text-[#6A6156] mb-1">
            <Users className="h-3.5 w-3.5 shrink-0 text-[#8C5E00]" />
            <span className="text-[10px] min-[380px]:text-[11px] font-semibold truncate">{t.kpiActiveClients}</span>
          </div>
          <p className="text-xl min-[380px]:text-2xl sm:text-3xl font-extrabold text-[#1E1B18] tabular-nums">
            {analytics.activeCustomers}
          </p>
        </div>
      </div>

      {/* Peak Hours Chart */}
      <section className="rounded-2xl border border-[#E6DEC9] bg-[#FFFFFF] p-4 sm:p-5 shadow-xs">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="h-4.5 w-4.5 text-[#8C5E00]" />
          <h3 className="text-sm font-bold text-[#1E1B18]">{t.peakHoursTitle}</h3>
        </div>

        {!hasCalls ? (
          <div className="rounded-xl bg-[#F9F6F0] border border-[#E6DEC9] px-4 py-8 text-center">
            <p className="text-xs text-[#6A6156]">{t.peakHoursEmpty}</p>
          </div>
        ) : (
          <div className="flex items-end gap-1.5 sm:gap-2 h-40 pt-4 px-1" dir="ltr">
            {analytics.peakHours.map((slot) => {
              const pct = slot.count > 0 ? Math.max(10, Math.round((slot.count / maxPeak) * 100)) : 4;
              return (
                <div
                  key={slot.hour}
                  className="flex-1 flex flex-col items-center justify-end gap-1.5 h-full"
                >
                  {slot.count > 0 && (
                    <span className="text-[10px] font-bold text-[#1E1B18] tabular-nums">
                      {slot.count}
                    </span>
                  )}
                  <div className="w-full flex items-end justify-center flex-1">
                    <div
                      className={`w-full max-w-[26px] rounded-t-md transition-all ${
                        slot.count > 0 ? 'bg-[#FFB800]' : 'bg-[#F5EFE6]'
                      }`}
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-medium text-[#6A6156] tabular-nums">
                    {slot.label.replace('h', '')}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* SIM Statistics */}
      <section className="rounded-2xl border border-[#E6DEC9] bg-[#FFFFFF] p-4 sm:p-5 shadow-xs">
        <div className="flex items-center gap-2 mb-3.5">
          <Smartphone className="h-4.5 w-4.5 text-[#8C5E00]" />
          <h3 className="text-sm font-bold text-[#1E1B18]">{t.simStatsTitle}</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {analytics.simUsage.map((sim) => (
            <div
              key={sim.simId}
              className="rounded-xl border border-[#E6DEC9] bg-[#F9F6F0] p-3.5 flex items-center justify-between gap-3"
            >
              <div>
                <p
                  className="text-sm font-bold text-[#1E1B18] w-fit"
                  style={{ direction: 'ltr', unicodeBidi: 'bidi-override' }}
                >
                  {sim.slotLabel}
                </p>
                <p className="text-xs text-[#6A6156]">{sim.carrierName}</p>
              </div>
              <div className="text-end">
                <p className="text-xl font-extrabold text-[#1E1B18] tabular-nums">
                  {sim.sentCount}
                </p>
                <p className="text-[11px] font-medium text-[#6A6156]">
                  {t.smsSentSuffix}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Top Clients */}
      <section className="rounded-2xl border border-[#E6DEC9] bg-[#FFFFFF] overflow-hidden shadow-xs">
        <div className="px-4 py-3.5 bg-[#F5EFE6] border-b border-[#E6DEC9] flex items-center gap-2">
          <Trophy className="h-4 w-4 text-[#8C5E00]" />
          <h3 className="text-sm font-bold text-[#1E1B18]">{t.topCustomersTitle}</h3>
        </div>

        {analytics.topCustomers.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <p className="text-xs text-[#6A6156]">{t.topCustomersEmpty}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E6DEC9] bg-[#F9F6F0] text-xs font-semibold text-[#6A6156]">
                  <th className="py-2.5 px-4 text-start">#</th>
                  <th className="py-2.5 px-4 text-start">{t.clientCol}</th>
                  <th className="py-2.5 px-4 text-center">{t.callsCol}</th>
                  <th className="py-2.5 px-4 text-center">{t.smsCol}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6DEC9]">
                {analytics.topCustomers.map((c, idx) => (
                  <tr key={c.id} className="hover:bg-[#F9F6F0]/70">
                    <td className="py-3 px-4 font-bold text-[#8C5E00] tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#1E1B18] text-xs sm:text-sm">
                        {c.name || t.unnamedCustomer}
                      </p>
                      <p
                        className="text-xs text-[#6A6156] tabular-nums w-fit"
                        style={{ direction: 'ltr', unicodeBidi: 'bidi-override' }}
                      >
                        {c.phoneNumber}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-center font-bold text-[#1E1B18] tabular-nums">
                      {c.callCount}
                    </td>
                    <td className="py-3 px-4 text-center font-semibold text-[#6A6156] tabular-nums">
                      {c.smsSentCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* SMS History Log */}
      <section className="rounded-2xl border border-[#E6DEC9] bg-[#FFFFFF] overflow-hidden shadow-xs">
        <div className="px-4 py-3.5 bg-[#F5EFE6] border-b border-[#E6DEC9] flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-[#8C5E00]" />
          <h3 className="text-sm font-bold text-[#1E1B18]">{t.smsHistoryTitle}</h3>
        </div>
        {recentLogs.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <p className="text-xs text-[#6A6156]">{t.smsHistoryEmpty}</p>
          </div>
        ) : (
          <ul className="divide-y divide-[#E6DEC9]">
            {recentLogs.map((log) => (
              <li key={log.id} className="px-4 py-3 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="text-xs font-bold text-[#1E1B18] tabular-nums w-fit"
                      style={{ direction: 'ltr', unicodeBidi: 'bidi-override' }}
                    >
                      {log.phoneNumber}
                    </span>
                    <span
                      className="rounded-md bg-[#F5EFE6] px-1.5 py-0.5 text-[10px] font-semibold text-[#1E1B18] w-fit"
                      style={{ direction: 'ltr', unicodeBidi: 'bidi-override' }}
                    >
                      {log.simSlotLabel}
                    </span>
                  </div>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                      log.status === 'Sent'
                        ? 'bg-[#DCFCE7] text-[#15803D]'
                        : log.status === 'Pending'
                          ? 'bg-[#FEF3C7] text-[#B45309]'
                          : 'bg-[#FEE2E2] text-[#B91C1C]'
                    }`}
                  >
                    {log.status === 'Sent'
                      ? t.statusSent
                      : log.status === 'Pending'
                        ? t.statusPending
                        : t.statusFailed}
                  </span>
                </div>
                <p className="text-xs text-[#6A6156]">{log.messageText}</p>
                <p className="text-[11px] text-[#8C8275]">{formatDateTime(log.sentAt, lang)}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
