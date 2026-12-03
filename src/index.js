'use strict';

const { load } = require('./config');

// What a request is sent with: the defaults, and what the caller changes.
function settings(overrides) {
  return load(overrides);
}

module.exports = { settings };
