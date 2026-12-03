'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const { settings } = require('../src/index');

test('a request starts from the defaults', () => {
  assert.deepEqual(settings(), { timeoutMs: 5000 });
});

test('a caller changes only what it names', () => {
  assert.equal(settings({ timeoutMs: 100 }).timeoutMs, 100);
});
