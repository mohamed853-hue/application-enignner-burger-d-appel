import test from 'node:test';
import assert from 'node:assert/strict';
import { formatClockForMode, toArabicDigits } from './clockHelpers';

test('toArabicDigits converts ASCII digits to Eastern Arabic-Indic numerals', () => {
  assert.equal(toArabicDigits('0123456789'), '٠١٢٣٤٥٦٧٨٩');
  assert.equal(toArabicDigits('11:10'), '١١:١٠');
});

test('formatClockForMode renders French 11h10 and Arabic ١١:١٠ from phone local time', () => {
  const sample = new Date(2026, 11, 21, 11, 10, 5);
  const fr = formatClockForMode(sample, 'fr');
  const ar = formatClockForMode(sample, 'ar');

  assert.equal(fr.timeText, '11h10');
  assert.equal(fr.secondsText, '05');
  assert.equal(fr.mode, 'fr');

  assert.equal(ar.timeText, '١١:١٠');
  assert.equal(ar.secondsText, '٠٥');
  assert.equal(ar.mode, 'ar');
  assert.ok(ar.dateText.length > 0);
});
