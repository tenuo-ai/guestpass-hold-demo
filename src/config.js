'use strict';

// The settings every environment starts from.
const defaults = Object.freeze({
  retries: 3,
  timeoutMs: 5000,
  region: 'eu-west-1',
});

function load(overrides = {}) {
  return { ...defaults, ...overrides };
}

module.exports = { defaults, load };
