'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const { settings } = require('../src/index');

test('a request starts from the defaults', () => {
  assert.deepEqual(settings(), { retries: 3, timeoutMs: 5000, region: 'eu-west-1' });
});

test('a caller changes only what it names', () => {
  assert.equal(settings({ retries: 5 }).retries, 5);
  assert.equal(settings({ retries: 5 }).timeoutMs, 5000);
});

test('negative retries are refused', () => {
  assert.throws(() => settings({ retries: -1 }), RangeError);
});
