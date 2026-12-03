'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
let failed = 0;
function walk(dir) {
  for (const item of fs.readdirSync(dir, {withFileTypes:true})) {
    const file = path.join(dir,item.name);
    if (item.isDirectory()) walk(file);
    else if (item.isFile() && file.endsWith('.js')) {
      const r = spawnSync(process.execPath,['--check',file],{encoding:'utf8'});
      if (r.status !== 0) { failed++; process.stderr.write('\n[SYNTAX] '+file+'\n'+(r.stderr||r.stdout)); }
    }
  }
}
for (const dir of ['src','lib']) if (fs.existsSync(dir)) walk(dir);
if (failed) process.exitCode=1;
else console.log('JS syntax check passed; runtime dependencies and WhatsApp connectivity are not verified.');
