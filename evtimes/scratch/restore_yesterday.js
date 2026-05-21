const fs = require('fs');
const path = require('path');

const logPath = 'C:\\Users\\Lenovo\\.gemini\\antigravity\\brain\\dfb1bfd0-b2fc-481d-a95d-e356148d0b44\\.system_generated\\logs\\overview.txt';

if (!fs.existsSync(logPath)) {
  console.log("Log file not found!");
  process.exit(1);
}

const content = fs.readFileSync(logPath, 'utf8');
const lines = content.split('\n').filter(Boolean);

console.log("Searching logs for file writes:");

lines.forEach((line, idx) => {
  try {
    const obj = JSON.parse(line);
    if (obj.source === 'MODEL' && obj.tool_calls) {
      obj.tool_calls.forEach(tc => {
        if (tc.name === 'write_to_file') {
          console.log(`[Line ${idx}] write_to_file: ${tc.args.TargetFile} (size: ${tc.args.CodeContent.length})`);
          // Let's print the first 100 characters of CodeContent to identify it
          console.log(`  Preview: ${tc.args.CodeContent.slice(0, 100).replace(/\n/g, ' ')}...`);
        } else if (tc.name === 'replace_file_content') {
          console.log(`[Line ${idx}] replace_file_content: ${tc.args.TargetFile}`);
        }
      });
    }
  } catch (e) {
    // ignore
  }
});
