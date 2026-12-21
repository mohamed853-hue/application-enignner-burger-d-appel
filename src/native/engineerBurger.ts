import { Capacitor, registerPlugin } from '@capacitor/core';
import type {
  AndroidPermissions,
  AppSettings,
  CallLogEntry,
  CustomerRecord,
  SimCardInfo,
  SmsLogEntry,
} from '../types';

export interface NativeSnapshot {
  permissions: AndroidPermissions;
  sims: SimCardInfo[];
  callHistory: CallLogEntry[];
  smsLogs: SmsLogEntry[];
  widgetPinned: boolean;
  openDialpad?: boolean;
  pendingDialNumber?: string;
}

interface EngineerBurgerPlugin {
  getSnapshot(): Promise<NativeSnapshot>;
  requestPermission(options: { permission: keyof AndroidPermissions | 'all' }): Promise<AndroidPermissions>;
  openPermissionSettings(options: { permission: keyof AndroidPermissions }): Promise<void>;
  placeCall(options: { phoneNumber: string; subscriptionId: number }): Promise<void>;
  pinWidget(): Promise<{ requested: boolean }>;
  shareCsv(options: { content: string }): Promise<void>;
  sharePdfReport(options: {
    customers: CustomerRecord[];
    callHistory: CallLogEntry[];
    smsLogs: SmsLogEntry[];
  }): Promise<void>;
  syncAutomationData(options: {
    settings: AppSettings;
    customers: CustomerRecord[];
  }): Promise<{ scheduled: boolean; error?: string }>;
}

export const engineerBurgerNative = registerPlugin<EngineerBurgerPlugin>('EngineerBurger');

export function isAndroidNative(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}
