'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const { about } = require('../src/about');

test('the About screen lists every change to the client', () => {
  const { changes } = about();
  assert.ok(changes.includes('Add a retries setting'));
  assert.ok(changes.includes('Add a region setting'));
});
