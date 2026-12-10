import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { normalizePhone, normalizeLead } from '../src/normalize-phone.js';
import { buildDedupeFilter } from '../src/build-dedupe-filter.js';

test('Russian +7 and domestic 8 formats share one key', () => {
  assert.equal(normalizePhone('+7 (999) 000-01-01'), '79990000101');
  assert.equal(normalizePhone('8 999 000 01 01'), '79990000101');
});

test('other international numbers retain all digits', () => {
  assert.equal(normalizePhone('+44 20 7946 0958'), '442079460958');
  assert.equal(normalizePhone('+81 90 1234 5678'), '819012345678');
});

test('ten-digit input is not assigned a country code', () => {
  assert.equal(normalizePhone('9990000101'), '9990000101');
});

test('missing contact produces an empty key rather than a shared number', () => {
  for (const value of [undefined, null, '', '  ']) {
    assert.equal(normalizePhone(value), '');
  }
});

test('normalizing preserves original contact and source fields', () => {
  const input = {
    name: 'Demo', phone: '+7 (999) 000-01-01', email: 'demo@example.com',
    source: 'quiz', created_at: '2026-12-09T11:45:00.000Z'
  };
  const output = normalizeLead(input);
  assert.equal(output.phone_key, '79990000101');
  assert.equal(output.phone, input.phone);
  assert.equal(output.source, 'quiz');
  assert.equal(output.created_at, input.created_at);
  assert.equal(input.phone_key, undefined);
});

test('copyable n8n snippet produces the documented item structure', () => {
  const snippet = readFileSync(new URL('../examples/normalize-phone.n8n.js', import.meta.url), 'utf8');
  const runCodeNode = new Function('$json', snippet);
  const input = { name: 'Demo', phone: '8 (999) 000-01-01', source: 'landing' };
  assert.deepEqual(runCodeNode(input), {
    json: { ...input, phone_key: '79990000101' }
  });
  assert.equal(input.phone_key, undefined);
});

test('filter computes a rolling 15-minute cutoff, including across midnight', () => {
  assert.equal(
    buildDedupeFilter('79990000101', '2026-12-10T00:05:00.000Z'),
    '(phone_key,eq,79990000101)~and(received_at,gt,exactDate,2026-12-09T23:50:00.000Z)'
  );
});

test('timezone offset is converted to the same absolute UTC cutoff', () => {
  assert.equal(
    buildDedupeFilter('79990000102', '2026-12-09T14:46:00+03:00'),
    '(phone_key,eq,79990000102)~and(received_at,gt,exactDate,2026-12-09T11:31:00.000Z)'
  );
});

test('empty contact uses a nonnumeric sentinel, not an empty-key comparison', () => {
  assert.match(buildDedupeFilter('', '2026-12-09T12:00:00Z'), /^\(phone_key,eq,__no_phone__\)/);
});

test('filter requires a normalized key and refuses delimiter injection', () => {
  assert.throws(() => buildDedupeFilter('123)~or(name,notblank)'), TypeError);
  assert.throws(() => buildDedupeFilter('+7 999'), TypeError);
});

test('invalid clock and nonpositive windows fail explicitly', () => {
  assert.throws(() => buildDedupeFilter('79990000101', 'invalid'), TypeError);
  assert.throws(() => buildDedupeFilter('79990000101', new Date(), 0), RangeError);
  assert.throws(() => buildDedupeFilter('79990000101', new Date(), -15), RangeError);
});
