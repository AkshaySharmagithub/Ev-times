const cp = require('child_process');
try {
  // Find commit from May 19
  const log = cp.execSync('git log --until="2026-05-19 23:59:59" -n 5 --oneline').toString();
  console.log("Commits up to May 19:");
  console.log(log);
} catch(e) {
  console.error(e.message);
}
