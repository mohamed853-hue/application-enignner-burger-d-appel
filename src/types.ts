export type Language = 'fr' | 'ar';

export type AppTab = 'calls' | 'stats' | 'settings';

export type WorkspaceMode = 'app' | 'maui';

export type SmsStatus = 'Sent' | 'Pending' | 'Failed';

export type CallDirection = 'incoming' | 'outgoing' | 'missed';

export interface SimCardInfo {
  id: number;
  slotIndex: number;
  slotLabel: string; // e.g., "SIM 1"
  carrierName: string; // e.g., "Djezzy"
  numberHint: string;
}

export interface CustomerRecord {
  id: string;
  phoneNumber: string;
  name: string; // Optional; empty string when unknown
  callCount: number;
  smsSentCount: number;
  lastCallAt: string; // ISO string
  lastCallDirection: CallDirection;
  lastSimSlotLabel: string; // "SIM 1" | "SIM 2"
  lastSmsAt: string | null; // ISO string or null
  excluded: boolean;
  callHours: number[]; // Hours (0-23) when calls occurred for real analytics
}

export interface CallLogEntry {
  id: string;
  phoneNumber: string;
  direction: CallDirection;
  simSlotLabel: string;
  occurredAt: string; // ISO string
  hour: number;
}

export interface SmsLogEntry {
  id: string;
  customerId: string;
  phoneNumber: string;
  customerName: string;
  messageText: string;
  simSlotLabel: string;
  simCarrier: string;
  sentAt: string; // ISO string
  status: SmsStatus;
  errorDetail?: string;
}

export interface AppSettings {
  selectedSimId: number;
  autoSmsEnabled: boolean; // STRICTLY FALSE by default
  messageTemplate: string; // Supports optional {nom} tag
  appendNameEnabled: boolean;
  delayHours: number; // e.g., 24, 48, or custom
  batchLimit: number; // max SMS per cycle (10, 20, 50...)
  cooldownDays: number; // anti-spam cooldown window in days
}

export interface AndroidPermissions {
  defaultDialer: boolean;
  readCallLog: boolean;
  readPhoneState: boolean;
  callPhone: boolean;
  answerPhoneCalls: boolean;
  sendSms: boolean;
  postNotifications: boolean;
}

export interface AppStateData {
  onboardingDone: boolean;
  widgetPinned: boolean;
  customers: CustomerRecord[];
  callHistory: CallLogEntry[];
  smsLogs: SmsLogEntry[];
  settings: AppSettings;
  sims: SimCardInfo[];
  permissions: AndroidPermissions;
}

export interface EligibilityResult {
  eligible: boolean;
  reason: 'eligible' | 'excluded' | 'cooldown' | 'delay_not_met';
  hoursRemaining?: number;
  daysRemaining?: number;
}

export interface AnalyticsSummary {
  totalCalls: number;
  totalSmsSent: number;
  totalSmsPending: number;
  totalSmsFailed: number;
  activeCustomers: number;
  excludedCustomers: number;
  peakHours: { hour: number; label: string; count: number }[];
  topCustomers: CustomerRecord[];
  simUsage: {
    simId: number;
    slotLabel: string;
    carrierName: string;
    sentCount: number;
    failedCount: number;
    pendingCount: number;
  }[];
}
