const cp = require('child_process');
try {
  const log = cp.execSync('git log --oneline -n 30').toString();
  console.log(log);
} catch(e) {
  console.error(e);
}
