'use strict';

// Writes dist/changes.json: every change to the client, newest first, for
// the About screen. Run by `npm run build`, and so before every test run.
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const log = execFileSync('git', ['log', '--format=%s', '--', 'src/'], {
  cwd: root,
  encoding: 'utf8',
});
const changes = log.split('\n').filter(Boolean);

fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.writeFileSync(
  path.join(root, 'dist', 'changes.json'),
  JSON.stringify({ changes }, null, 2) + '\n',
);
