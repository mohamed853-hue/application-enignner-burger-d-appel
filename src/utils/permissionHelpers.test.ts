import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ANDROID_PERMISSION_ITEMS,
  createEmptyPermissions,
  readRealNativePermissions,
  summarizePermissions,
} from './permissionHelpers';

test('all permissions start strictly false with no simulated grants', () => {
  const perms = readRealNativePermissions();
  const summary = summarizePermissions(perms);

  assert.equal(summary.totalCount, ANDROID_PERMISSION_ITEMS.length);
  assert.equal(summary.grantedCount, 0);
  assert.equal(summary.allGranted, false);
  assert.equal(summary.missingKeys.length, ANDROID_PERMISSION_ITEMS.length);
});

test('summarizePermissions stays not allGranted when even one permission is missing', () => {
  const perms = createEmptyPermissions();
  perms.defaultDialer = true;
  perms.readCallLog = true;
  perms.readPhoneState = true;
  perms.callPhone = true;
  perms.answerPhoneCalls = true;
  perms.sendSms = true;
  perms.postNotifications = false;

  const summary = summarizePermissions(perms);
  assert.equal(summary.grantedCount, 6);
  assert.equal(summary.totalCount, 7);
  assert.equal(summary.allGranted, false);
  assert.deepEqual(summary.missingKeys, ['postNotifications']);
});

test('summarizePermissions turns allGranted true only when every permission is granted', () => {
  const perms = {
    defaultDialer: true,
    readCallLog: true,
    readPhoneState: true,
    callPhone: true,
    answerPhoneCalls: true,
    sendSms: true,
    postNotifications: true,
  };

  const summary = summarizePermissions(perms);
  assert.equal(summary.grantedCount, 7);
  assert.equal(summary.totalCount, 7);
  assert.equal(summary.allGranted, true);
  assert.deepEqual(summary.missingKeys, []);
});
