const { execSync } = require('child_process');

try {
  // Find all commits that contain homepage.css or where it was deleted
  console.log("Checking git history for homepage.css:");
  const log = execSync('git log --all --full-history --oneline -- "**/homepage.css"', { encoding: 'utf8' });
  console.log(log);

  // If there are commits, show the contents of homepage.css from the last commit where it existed
  if (log.trim()) {
    const firstCommit = log.trim().split('\n')[0].split(' ')[0];
    console.log(`\nShowing contents of homepage.css from commit ${firstCommit}:`);
    const content = execSync(`git show ${firstCommit}:evtimes/app/homepage.css`, { encoding: 'utf8' });
    console.log(content.slice(0, 1000));
    console.log("\n... (truncated)");
  } else {
    console.log("No commits found containing homepage.css");
  }
} catch (e) {
  console.error("Error:", e.message);
}
