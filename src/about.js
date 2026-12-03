'use strict';

const { changes } = require('../dist/changes.json');

// What the About screen shows.
function about() {
  return { name: 'orders-client', changes };
}

module.exports = { about };
