import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSmsMessage,
  checkSmsEligibility,
  computeAnalytics,
  countCallsToday,
  generateCsvContent,
  normalizePhoneNumber,
  selectAutomatedRecipients,
} from './smsEngine';
import type { CallLogEntry, CustomerRecord, SimCardInfo } from '../types';

const sims: SimCardInfo[] = [
  { id: 1, slotIndex: 0, slotLabel: 'SIM 1', carrierName: 'Opérateur 1', numberHint: '' },
  { id: 2, slotIndex: 1, slotLabel: 'SIM 2', carrierName: 'Opérateur 2', numberHint: '' },
];

const now = new Date('2026-12-21T20:00:00.000Z').getTime();

const customers: CustomerRecord[] = [
  {
    id: 'c1',
    phoneNumber: '+213 770 11 22 33',
    name: 'Amine',
    callCount: 4,
    smsSentCount: 0,
    lastCallAt: '2026-12-19T18:00:00.000Z', // 50h ago
    lastCallDirection: 'incoming',
    lastSimSlotLabel: 'SIM 1',
    lastSmsAt: null,
    excluded: false,
    callHours: [18, 19, 20, 20],
  },
  {
    id: 'c2',
    phoneNumber: '+213 550 44 55 66',
    name: '',
    callCount: 2,
    smsSentCount: 1,
    lastCallAt: '2026-12-19T10:00:00.000Z',
    lastCallDirection: 'outgoing',
    lastSimSlotLabel: 'SIM 2',
    lastSmsAt: '2026-12-18T10:00:00.000Z', // 3 days ago -> blocked by 7-day cooldown
    excluded: false,
    callHours: [10, 12],
  },
  {
    id: 'c3',
    phoneNumber: '+213 661 77 88 99',
    name: 'Fournisseur',
    callCount: 10,
    smsSentCount: 0,
    lastCallAt: '2026-12-18T08:00:00.000Z',
    lastCallDirection: 'incoming',
    lastSimSlotLabel: 'SIM 1',
    lastSmsAt: null,
    excluded: true,
    callHours: [8],
  },
];

test('buildSmsMessage handles {nom} placeholder and conditional append safely', () => {
  assert.equal(
    buildSmsMessage({ messageTemplate: 'Merci {nom} ! À bientôt.', appendNameEnabled: true }, 'Amine'),
    'Merci Amine ! À bientôt.',
  );
  assert.equal(
    buildSmsMessage({ messageTemplate: 'Merci {nom} ! À bientôt.', appendNameEnabled: true }, ''),
    'Merci! À bientôt.',
  );
  assert.equal(
    buildSmsMessage({ messageTemplate: 'Merci pour votre commande !', appendNameEnabled: true }, 'Yasmine'),
    'Merci pour votre commande ! Yasmine',
  );
  assert.equal(
    buildSmsMessage({ messageTemplate: 'Merci pour votre commande !', appendNameEnabled: false }, 'Yasmine'),
    'Merci pour votre commande !',
  );
});

test('selectAutomatedRecipients returns empty list when autoSmsEnabled is strictly false', () => {
  const blocked = selectAutomatedRecipients(
    customers,
    { autoSmsEnabled: false, batchLimit: 20, cooldownDays: 7, delayHours: 24 },
    now,
  );
  assert.equal(blocked.length, 0);

  const allowed = selectAutomatedRecipients(
    customers,
    { autoSmsEnabled: true, batchLimit: 20, cooldownDays: 7, delayHours: 24 },
    now,
  );
  assert.equal(allowed.length, 1);
  assert.equal(allowed[0].id, 'c1');
});

test('checkSmsEligibility enforces exclusion, cooldownDays, and delayHours', () => {
  assert.equal(checkSmsEligibility(customers[2], 7, now, 24).reason, 'excluded');
  const cd = checkSmsEligibility(customers[1], 7, now, 24);
  assert.equal(cd.eligible, false);
  assert.equal(cd.reason, 'cooldown');
  assert.equal(cd.daysRemaining, 4);

  const delay = checkSmsEligibility(
    { excluded: false, lastSmsAt: null, lastCallAt: '2026-12-21T16:00:00.000Z' },
    7,
    now,
    24,
  );
  assert.equal(delay.reason, 'delay_not_met');
  assert.equal(delay.hoursRemaining, 20);
});

test('computeAnalytics handles completely empty initial database cleanly', () => {
  const stats = computeAnalytics([], [], [], sims);
  assert.equal(stats.totalCalls, 0);
  assert.equal(stats.totalSmsSent, 0);
  assert.equal(stats.activeCustomers, 0);
  assert.equal(stats.topCustomers.length, 0);
  assert.equal(stats.simUsage[0].sentCount, 0);
});

test('computeAnalytics aggregates callHistory hours and generateCsvContent outputs UTF-8 BOM', () => {
  const calls: CallLogEntry[] = [
    { id: 'ev1', phoneNumber: '+213 770 11 22 33', direction: 'incoming', simSlotLabel: 'SIM 1', occurredAt: '2026-12-21T19:00:00Z', hour: 19 },
    { id: 'ev2', phoneNumber: '+213 770 11 22 33', direction: 'outgoing', simSlotLabel: 'SIM 1', occurredAt: '2026-12-21T20:10:00Z', hour: 20 },
  ];
  const stats = computeAnalytics(customers, calls, [], sims);
  assert.equal(stats.totalCalls, 2);
  assert.equal(stats.peakHours.find((h) => h.hour === 20)?.count, 1);
  assert.equal(normalizePhoneNumber(' +213 770-11 22 33 '), '+213770112233');
  const csv = generateCsvContent(customers, calls, []);
  assert.ok(csv.startsWith('\uFEFF'));
  assert.ok(csv.includes('APPEL'));
});

test('countCallsToday counts only calls from the current local calendar day', () => {
  const ref = new Date(2026, 11, 21, 14, 0, 0);
  const calls: CallLogEntry[] = [
    { id: 't1', phoneNumber: '0770112233', direction: 'incoming', simSlotLabel: 'SIM 1', occurredAt: new Date(2026, 11, 21, 9, 15).toISOString(), hour: 9 },
    { id: 't2', phoneNumber: '0770112233', direction: 'outgoing', simSlotLabel: 'SIM 1', occurredAt: new Date(2026, 11, 21, 13, 45).toISOString(), hour: 13 },
    { id: 'y1', phoneNumber: '0550445566', direction: 'incoming', simSlotLabel: 'SIM 2', occurredAt: new Date(2026, 11, 20, 22, 10).toISOString(), hour: 22 },
  ];
  assert.equal(countCallsToday(calls, ref), 2);
});

