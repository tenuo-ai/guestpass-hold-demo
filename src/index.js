'use strict';

const { load } = require('./Config');

// What a request is sent with: the defaults, and what the caller changes.
function settings(overrides) {
  const merged = load(overrides);
  if (merged.retries < 0) {
    throw new RangeError('retries cannot be negative');
  }
  return merged;
}

module.exports = { settings };
