const fs = require('fs');
const path = require('path');

const base = 'C:\\Users\\Lenovo\\.gemini\\antigravity\\brain';

function scan(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      scan(full);
    } else {
      if (entry.name.includes('walkthrough.md') || entry.name.includes('implementation_plan.md')) {
        const rel = path.relative(base, full);
        console.log(`- ${rel} (${fs.statSync(full).size} bytes, mtime: ${fs.statSync(full).mtime.toISOString()})`);
      }
    }
  }
}

scan(base);
