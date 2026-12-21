import type {
  AnalyticsSummary,
  AppSettings,
  CallLogEntry,
  CustomerRecord,
  EligibilityResult,
  SimCardInfo,
  SmsLogEntry,
} from '../types';

/**
 * Construit le texte SMS à partir du modèle configuré.
 * Règle de sécurité :
 * - Si le modèle contient {nom}, il est remplacé par le nom (s'il existe) ou supprimé proprement.
 * - Si {nom} est absent, le nom n'est ajouté à la fin QUE si appendNameEnabled est vrai ET qu'un nom non vide existe.
 */
export function buildSmsMessage(
  settings: Pick<AppSettings, 'messageTemplate' | 'appendNameEnabled'>,
  customerName: string | null | undefined,
): string {
  const template = settings.messageTemplate.trim();
  const cleanName = (customerName ?? '').trim();

  if (!template) return '';

  if (template.includes('{nom}')) {
    if (settings.appendNameEnabled && cleanName) {
      return template.replace(/\{nom\}/g, cleanName).replace(/\s{2,}/g, ' ').trim();
    }
    return template
      .replace(/\s*\{nom\}\s*/g, ' ')
      .replace(/\s+([!?.,])/g, '$1')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  if (settings.appendNameEnabled && cleanName) {
    return `${template} ${cleanName}`;
  }

  return template;
}

/**
 * Vérifie l'éligibilité d'un numéro pour recevoir un SMS automatique,
 * en respectant l'exclusion, la fenêtre anti-spam (en jours) et le délai après appel (en heures).
 */
export function checkSmsEligibility(
  customer: Pick<CustomerRecord, 'excluded' | 'lastSmsAt' | 'lastCallAt'>,
  cooldownDays: number,
  nowMs: number = Date.now(),
  delayHours: number = 0,
): EligibilityResult {
  if (customer.excluded) {
    return { eligible: false, reason: 'excluded' };
  }

  if (customer.lastSmsAt && cooldownDays > 0) {
    const lastSmsMs = new Date(customer.lastSmsAt).getTime();
    const elapsedDays = (nowMs - lastSmsMs) / (1000 * 60 * 60 * 24);
    if (elapsedDays < cooldownDays) {
      return {
        eligible: false,
        reason: 'cooldown',
        daysRemaining: Math.ceil(cooldownDays - elapsedDays),
      };
    }
  }

  if (delayHours > 0) {
    const lastCallMs = new Date(customer.lastCallAt).getTime();
    const elapsedHours = (nowMs - lastCallMs) / (1000 * 60 * 60);
    if (elapsedHours < delayHours) {
      return {
        eligible: false,
        reason: 'delay_not_met',
        hoursRemaining: Math.ceil(delayHours - elapsedHours),
      };
    }
  }

  return { eligible: true, reason: 'eligible' };
}

/**
 * Sélectionne les destinataires d'un cycle WorkManager ou manuel.
 * Ne sélectionne RIEN si autoSmsEnabled est false (sécurité critique en arrière-plan).
 */
export function selectAutomatedRecipients(
  customers: CustomerRecord[],
  settings: Pick<AppSettings, 'autoSmsEnabled' | 'batchLimit' | 'cooldownDays' | 'delayHours'>,
  nowMs: number = Date.now(),
): CustomerRecord[] {
  if (!settings.autoSmsEnabled) {
    return [];
  }

  const limit = Math.max(1, settings.batchLimit);
  return [...customers]
    .filter((c) => checkSmsEligibility(c, settings.cooldownDays, nowMs, settings.delayHours).eligible)
    .sort((a, b) => {
      if (!a.lastSmsAt && b.lastSmsAt) return -1;
      if (a.lastSmsAt && !b.lastSmsAt) return 1;
      return b.callCount - a.callCount;
    })
    .slice(0, limit);
}

/**
 * Calcule des statistiques 100% basées sur les données réelles de la base locale.
 */
export function computeAnalytics(
  customers: CustomerRecord[],
  callHistory: CallLogEntry[],
  smsLogs: SmsLogEntry[],
  sims: SimCardInfo[],
): AnalyticsSummary {
  const totalCalls = callHistory.length > 0
    ? callHistory.length
    : customers.reduce((sum, c) => sum + c.callCount, 0);
  const totalSmsSent = smsLogs.filter((l) => l.status === 'Sent').length;
  const totalSmsPending = smsLogs.filter((l) => l.status === 'Pending').length;
  const totalSmsFailed = smsLogs.filter((l) => l.status === 'Failed').length;
  const activeCustomers = customers.filter((c) => !c.excluded).length;
  const excludedCustomers = customers.filter((c) => c.excluded).length;

  const hourCounts = new Map<number, number>();
  for (let h = 10; h <= 23; h += 1) {
    hourCounts.set(h, 0);
  }
  if (callHistory.length > 0) {
    for (const ev of callHistory) {
      hourCounts.set(ev.hour, (hourCounts.get(ev.hour) ?? 0) + 1);
    }
  } else {
    for (const customer of customers) {
      for (const h of customer.callHours) {
        hourCounts.set(h, (hourCounts.get(h) ?? 0) + 1);
      }
    }
  }

  const peakHours = Array.from(hourCounts.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([hour, count]) => ({
      hour,
      label: `${String(hour).padStart(2, '0')}h`,
      count,
    }));

  const topCustomers = [...customers]
    .filter((c) => !c.excluded)
    .sort((a, b) => {
      if (b.callCount !== a.callCount) return b.callCount - a.callCount;
      return b.smsSentCount - a.smsSentCount;
    })
    .slice(0, 10);

  const simUsage = sims.map((sim) => {
    const logsForSim = smsLogs.filter((l) => l.simSlotLabel === sim.slotLabel);
    return {
      simId: sim.id,
      slotLabel: sim.slotLabel,
      carrierName: sim.carrierName,
      sentCount: logsForSim.filter((l) => l.status === 'Sent').length,
      failedCount: logsForSim.filter((l) => l.status === 'Failed').length,
      pendingCount: logsForSim.filter((l) => l.status === 'Pending').length,
    };
  });

  return {
    totalCalls,
    totalSmsSent,
    totalSmsPending,
    totalSmsFailed,
    activeCustomers,
    excludedCustomers,
    peakHours,
    topCustomers,
    simUsage,
  };
}

export function normalizePhoneNumber(raw: string): string {
  const trimmed = raw.trim();
  const hasPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/\D/g, '');
  if (!digits) return '';
  return hasPlus ? `+${digits}` : digits;
}

export function generateCsvContent(
  customers: CustomerRecord[],
  callHistory: CallLogEntry[],
  smsLogs: SmsLogEntry[],
): string {
  const esc = (value: string | number | boolean | null | undefined): string => {
    const str = String(value ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const lines: string[] = [];
  lines.push(
    ['Type', 'Telephone', 'Nom', 'TotalAppels', 'TotalSms', 'DernierAppel', 'DernierSms', 'Exclu'].join(','),
  );
  for (const c of customers) {
    lines.push(
      [
        'CLIENT',
        esc(c.phoneNumber),
        esc(c.name),
        c.callCount,
        c.smsSentCount,
        esc(c.lastCallAt),
        esc(c.lastSmsAt ?? ''),
        c.excluded ? 'OUI' : 'NON',
      ].join(','),
    );
  }

  lines.push('');
  lines.push(['Type', 'Telephone', 'Direction', 'SIM', 'Date'].join(','));
  for (const call of callHistory) {
    lines.push(
      ['APPEL', esc(call.phoneNumber), esc(call.direction), esc(call.simSlotLabel), esc(call.occurredAt)].join(','),
    );
  }

  lines.push('');
  lines.push(['Type', 'Telephone', 'Nom', 'SIM', 'Operateur', 'Statut', 'Date', 'Message'].join(','));
  for (const log of smsLogs) {
    lines.push(
      [
        'SMS',
        esc(log.phoneNumber),
        esc(log.customerName),
        esc(log.simSlotLabel),
        esc(log.simCarrier),
        esc(log.status),
        esc(log.sentAt),
        esc(log.messageText.replace(/\r?\n/g, ' | ')),
      ].join(','),
    );
  }

  return '\uFEFF' + lines.join('\r\n');
}

export function countCallsToday(callHistory: CallLogEntry[], now: Date = new Date()): number {
  const y = now.getFullYear();
  const m = now.getMonth();
  const d = now.getDate();
  let count = 0;
  for (const call of callHistory) {
    const dt = new Date(call.occurredAt);
    if (
      !Number.isNaN(dt.getTime()) &&
      dt.getFullYear() === y &&
      dt.getMonth() === m &&
      dt.getDate() === d
    ) {
      count += 1;
    }
  }
  return count;
}

export function formatDateTime(iso: string | null, lang: 'fr' | 'ar'): string {
  if (!iso) return lang === 'ar' ? 'لا يوجد' : 'Jamais';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-DZ' : 'fr-FR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}
