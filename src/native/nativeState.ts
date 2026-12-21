import type { AppStateData, CallLogEntry, CustomerRecord, SmsLogEntry } from '../types';
import type { NativeSnapshot } from './engineerBurger';
import { normalizePhoneNumber } from '../utils/smsEngine';

export function mergeNativeSnapshot(
  current: AppStateData,
  snapshot: NativeSnapshot,
): AppStateData {
  const knownCallIds = new Set(current.callHistory.map((call) => call.id));
  const newCalls = snapshot.callHistory.filter((call) => !knownCallIds.has(call.id));
  const knownSmsIds = new Set(current.smsLogs.map((log) => log.id));
  const newSmsLogs = snapshot.smsLogs.filter((log) => !knownSmsIds.has(log.id));
  const permissions = samePermissions(current.permissions, snapshot.permissions)
    ? current.permissions
    : snapshot.permissions;
  const sims = sameSims(current.sims, snapshot.sims) ? current.sims : snapshot.sims;
  const settings = snapshot.sims.some((sim) => sim.id === current.settings.selectedSimId)
    || snapshot.sims.length === 0
    ? current.settings
    : { ...current.settings, selectedSimId: snapshot.sims[0].id };
  const callHistory = newCalls.length === 0
    ? current.callHistory
    : mergeById(current.callHistory, newCalls).sort(
        (left, right) => new Date(right.occurredAt).getTime() - new Date(left.occurredAt).getTime(),
      );
  const smsLogs = newSmsLogs.length === 0
    ? current.smsLogs
    : mergeById(current.smsLogs, newSmsLogs).sort(
        (left, right) => new Date(right.sentAt).getTime() - new Date(left.sentAt).getTime(),
      );

  let customers = current.customers;
  if (newCalls.length > 0 || newSmsLogs.length > 0) {
    const updatedCustomers = new Map(current.customers.map((customer) => [customer.phoneNumber, customer]));
    for (const call of newCalls) {
      const phoneNumber = normalizePhoneNumber(call.phoneNumber);
      if (!phoneNumber) continue;

      const existing = updatedCustomers.get(phoneNumber);
      updatedCustomers.set(phoneNumber, existing
        ? {
            ...existing,
            callCount: existing.callCount + 1,
            lastCallAt: call.occurredAt,
            lastCallDirection: call.direction,
            lastSimSlotLabel: call.simSlotLabel,
            callHours: [...existing.callHours, call.hour],
          }
        : createCustomerFromCall(phoneNumber, call));
    }

    for (const log of newSmsLogs) {
      if (log.status !== 'Sent') continue;
      const phoneNumber = normalizePhoneNumber(log.phoneNumber);
      if (!phoneNumber) continue;
      const existing = updatedCustomers.get(phoneNumber);
      if (existing) {
        updatedCustomers.set(phoneNumber, {
          ...existing,
          smsSentCount: existing.smsSentCount + 1,
          lastSmsAt: log.sentAt,
        });
      }
    }
    customers = [...updatedCustomers.values()].sort(
      (left, right) => new Date(right.lastCallAt).getTime() - new Date(left.lastCallAt).getTime(),
    );
  }

  const widgetPinned = snapshot.widgetPinned;
  if (
    permissions === current.permissions
    && sims === current.sims
    && settings === current.settings
    && widgetPinned === current.widgetPinned
    && customers === current.customers
    && callHistory === current.callHistory
    && smsLogs === current.smsLogs
  ) {
    return current;
  }

  return {
    ...current,
    permissions,
    sims,
    settings,
    widgetPinned,
    customers,
    callHistory,
    smsLogs,
  };
}

function createCustomerFromCall(phoneNumber: string, call: CallLogEntry): CustomerRecord {
  return {
    id: `native-customer-${phoneNumber}`,
    phoneNumber,
    name: '',
    callCount: 1,
    smsSentCount: 0,
    lastCallAt: call.occurredAt,
    lastCallDirection: call.direction,
    lastSimSlotLabel: call.simSlotLabel,
    lastSmsAt: null,
    excluded: false,
    callHours: [call.hour],
  };
}

function mergeById<T extends { id: string }>(...lists: T[][]): T[] {
  const merged = new Map<string, T>();
  for (const list of lists) {
    for (const item of list) {
      merged.set(item.id, item);
    }
  }
  return [...merged.values()];
}

function samePermissions(
  left: AppStateData['permissions'],
  right: AppStateData['permissions'],
): boolean {
  return left.defaultDialer === right.defaultDialer
    && left.readCallLog === right.readCallLog
    && left.readPhoneState === right.readPhoneState
    && left.callPhone === right.callPhone
    && left.answerPhoneCalls === right.answerPhoneCalls
    && left.sendSms === right.sendSms
    && left.postNotifications === right.postNotifications;
}

function sameSims(left: AppStateData['sims'], right: AppStateData['sims']): boolean {
  return left.length === right.length && left.every((sim, index) => {
    const other = right[index];
    return sim.id === other.id
      && sim.slotIndex === other.slotIndex
      && sim.slotLabel === other.slotLabel
      && sim.carrierName === other.carrierName
      && sim.numberHint === other.numberHint;
  });
}
