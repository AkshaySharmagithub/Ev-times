const fs = require('fs');

const diffPath = 'scratch/diffs.txt';
if (fs.existsSync(diffPath)) {
  const content = fs.readFileSync(diffPath, 'utf16le');
  fs.writeFileSync('scratch/diffs_utf8.txt', content, 'utf8');
  console.log("Converted diffs to UTF-8.");
} else {
  console.log("Diff file not found.");
}
