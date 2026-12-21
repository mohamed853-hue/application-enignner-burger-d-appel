import assert from 'node:assert/strict';
import test from 'node:test';
import { createEmptyState } from '../data/seedData';
import { createEmptyPermissions } from '../utils/permissionHelpers';
import { mergeNativeSnapshot } from './nativeState';
import type { NativeSnapshot } from './engineerBurger';

const emptySnapshot = (): NativeSnapshot => ({
  permissions: createEmptyPermissions(),
  sims: [],
  callHistory: [],
  smsLogs: [],
  widgetPinned: false,
});

test('native calls create a customer once and repeated snapshots do not increment its count', () => {
  const snapshot = emptySnapshot();
  snapshot.sims = [{
    id: 8,
    slotIndex: 1,
    slotLabel: 'SIM 2',
    carrierName: 'Carrier',
    numberHint: '',
  }];
  snapshot.callHistory = [{
    id: 'android-call-42',
    phoneNumber: '+213555123456',
    direction: 'incoming',
    simSlotLabel: 'SIM 2',
    occurredAt: '2026-01-02T10:00:00.000Z',
    hour: 10,
  }];

  const first = mergeNativeSnapshot(createEmptyState(), snapshot);
  const repeated = mergeNativeSnapshot(first, snapshot);

  assert.equal(repeated, first);
  assert.equal(first.customers[0].callCount, 1);
  assert.equal(repeated.customers[0].callCount, 1);
  assert.equal(repeated.callHistory.length, 1);
  assert.deepEqual(repeated.sims, snapshot.sims);
  assert.equal(repeated.settings.selectedSimId, 8);
});

test('new native successful SMS logs update a known customer only once', () => {
  const base = createEmptyState();
  base.customers = [{
    id: 'customer-1',
    phoneNumber: '0555123456',
    name: 'Amine',
    callCount: 1,
    smsSentCount: 0,
    lastCallAt: '2026-01-02T10:00:00.000Z',
    lastCallDirection: 'incoming',
    lastSimSlotLabel: 'SIM 1',
    lastSmsAt: null,
    excluded: false,
    callHours: [10],
  }];
  const snapshot = emptySnapshot();
  snapshot.smsLogs = [{
    id: 'native-sms-1',
    customerId: 'customer-1',
    phoneNumber: '0555123456',
    customerName: 'Amine',
    messageText: 'Merci',
    simSlotLabel: 'SIM 1',
    simCarrier: 'Carrier',
    sentAt: '2026-01-03T10:00:00.000Z',
    status: 'Sent',
  }];

  const first = mergeNativeSnapshot(base, snapshot);
  const repeated = mergeNativeSnapshot(first, snapshot);

  assert.equal(first.customers[0].smsSentCount, 1);
  assert.equal(repeated.customers[0].smsSentCount, 1);
  assert.equal(repeated.customers[0].lastSmsAt, snapshot.smsLogs[0].sentAt);
});
