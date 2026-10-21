import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stampPut } from '../sync-stamps.js';

test('an older writer gets machine weight steps stamped per exercise, including removal', () => {
  const current = { _ts: 1, exSteps: { a: [18, 25], b: [5, 10] } };
  const next = { _ts: 2, exSteps: { a: [18, 25, 32] } };
  stampPut(current, next, { overRead: true, stamped: false, now: 1000 });
  assert.ok(next.edited['exSteps.a'] >= 1000);
  assert.ok(next.edited['exSteps.b'] >= 1000);
  assert.equal(next.edited.exSteps, undefined);
});
