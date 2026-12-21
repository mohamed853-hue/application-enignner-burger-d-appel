import { Printer, X } from 'lucide-react';
import type { AnalyticsSummary, Language } from '../types';
import type { Translations } from '../utils/i18n';

interface PdfReportModalProps {
  lang: Language;
  t: Translations;
  analytics: AnalyticsSummary;
  onPrint: () => void;
  onClose: () => void;
}

export function PdfReportModal({
  lang,
  t,
  analytics,
  onPrint,
  onClose,
}: PdfReportModalProps) {
  const isRtl = lang === 'ar';
  const maxPeak = Math.max(1, ...analytics.peakHours.map((p) => p.count));
  const generatedLabel = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-DZ' : 'fr-FR', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(new Date());

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E1B18]/50 p-3 sm:p-6 overflow-y-auto print:static print:bg-white print:p-0"
      onClick={onClose}
    >
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl rounded-2xl border border-[#E6DEC9] bg-[#FFFFFF] shadow-2xl overflow-hidden print:border-0 print:shadow-none print:rounded-none"
      >
        {/* Screen action toolbar */}
        <div className="flex items-center justify-between px-5 py-3 bg-[#F5EFE6] border-b border-[#E6DEC9] print:hidden">
          <h2 className="text-sm font-bold text-[#1E1B18]">{t.pdfModalTitle}</h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onPrint}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFB800] hover:bg-[#E5A600] px-3.5 py-1.5 text-xs font-bold text-[#1E1B18] cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              {t.pdfPrintBtn}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.pdfCloseBtn}
              className="h-8 w-8 rounded-full flex items-center justify-center text-[#6A6156] hover:bg-[#E6DEC9]/60 cursor-pointer"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>

        {/* Printable A4 Report Content */}
        <div className="p-6 sm:p-8 space-y-6 bg-[#FFFFFF] text-[#1E1B18]">
          {/* Brand Header */}
          <div className="flex items-center justify-between gap-4 pb-5 border-b-4 border-[#FFB800]">
            <div className="flex items-center gap-3.5">
              <img
                src="/assets/aistudio/image_7a7d1aca.png"
                alt="Engineer Burger"
                className="h-16 w-16 object-contain mix-blend-multiply"
              />
              <div>
                <h1 className="text-xl font-extrabold text-[#1E1B18]">
                  Engineer Burger — المهندس برغر
                </h1>
                <p className="text-xs text-[#6A6156] mt-0.5">
                  {t.statsTitle} · {generatedLabel}
                </p>
              </div>
            </div>
          </div>

          {/* KPI Summary */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-[#E6DEC9] bg-[#F9F6F0] p-4">
              <p className="text-xs font-semibold text-[#6A6156]">{t.kpiTotalCalls}</p>
              <p className="text-2xl font-extrabold text-[#1E1B18] mt-1 tabular-nums">
                {analytics.totalCalls}
              </p>
            </div>
            <div className="rounded-xl border border-[#E6DEC9] bg-[#F9F6F0] p-4">
              <p className="text-xs font-semibold text-[#6A6156]">{t.kpiTotalSms}</p>
              <p className="text-2xl font-extrabold text-[#1E1B18] mt-1 tabular-nums">
                {analytics.totalSmsSent}
              </p>
            </div>
            <div className="rounded-xl border border-[#E6DEC9] bg-[#F9F6F0] p-4">
              <p className="text-xs font-semibold text-[#6A6156]">{t.kpiActiveClients}</p>
              <p className="text-2xl font-extrabold text-[#1E1B18] mt-1 tabular-nums">
                {analytics.activeCustomers}
              </p>
            </div>
          </div>

          {/* SIM Breakdown */}
          <div>
            <h3 className="text-sm font-bold text-[#1E1B18] mb-2">{t.simStatsTitle}</h3>
            <div className="grid grid-cols-2 gap-3">
              {analytics.simUsage.map((sim) => (
                <div
                  key={sim.simId}
                  className="rounded-xl border border-[#E6DEC9] px-4 py-3 flex items-center justify-between"
                >
                  <span
                    className="text-sm font-bold w-fit"
                    style={{ direction: 'ltr', unicodeBidi: 'bidi-override' }}
                  >
                    {sim.slotLabel}
                  </span>
                  <span className="text-sm font-bold text-[#8C5E00] tabular-nums">
                    {sim.sentCount} {t.smsSentSuffix}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Peak Hours */}
          <div>
            <h3 className="text-sm font-bold text-[#1E1B18] mb-2">{t.peakHoursTitle}</h3>
            {analytics.totalCalls === 0 ? (
              <p className="text-xs text-[#6A6156]">{t.peakHoursEmpty}</p>
            ) : (
              <div className="flex items-end gap-1.5 h-28 pt-2 border-b border-[#E6DEC9]" dir="ltr">
                {analytics.peakHours.map((slot) => (
                  <div
                    key={slot.hour}
                    className="flex-1 flex flex-col items-center justify-end gap-1 h-full"
                  >
                    <div
                      className={`w-full rounded-t-sm ${
                        slot.count > 0 ? 'bg-[#FFB800]' : 'bg-[#F5EFE6]'
                      }`}
                      style={{
                        height: `${
                          slot.count > 0 ? Math.max(12, Math.round((slot.count / maxPeak) * 100)) : 5
                        }%`,
                      }}
                    />
                    <span className="text-[9px] text-[#6A6156] tabular-nums">
                      {slot.label}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Top Clients Table */}
          <div>
            <h3 className="text-sm font-bold text-[#1E1B18] mb-2">{t.topCustomersTitle}</h3>
            {analytics.topCustomers.length === 0 ? (
              <p className="text-xs text-[#6A6156]">{t.topCustomersEmpty}</p>
            ) : (
              <table className="w-full text-xs border border-[#E6DEC9] rounded-xl overflow-hidden">
                <thead className="bg-[#F5EFE6] text-[#6A6156]">
                  <tr>
                    <th className="py-2 px-3 text-start">#</th>
                    <th className="py-2 px-3 text-start">{t.clientCol}</th>
                    <th className="py-2 px-3 text-center">{t.callsCol}</th>
                    <th className="py-2 px-3 text-center">{t.smsCol}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6DEC9]">
                  {analytics.topCustomers.map((c, idx) => (
                    <tr key={c.id}>
                      <td className="py-2 px-3 font-bold tabular-nums">{idx + 1}</td>
                      <td className="py-2 px-3">
                        <span className="font-semibold">{c.name || t.unnamedCustomer}</span>{' '}
                        <span
                          className="text-[#6A6156] tabular-nums inline-block"
                          style={{ direction: 'ltr', unicodeBidi: 'bidi-override' }}
                        >
                          ({c.phoneNumber})
                        </span>
                      </td>
                      <td className="py-2 px-3 text-center font-bold tabular-nums">{c.callCount}</td>
                      <td className="py-2 px-3 text-center tabular-nums">{c.smsSentCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
