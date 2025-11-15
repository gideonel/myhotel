const fs = require('fs');
const path = require('path');

function readAllFiles(dir, list = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === 'node_modules' || e.name === '.next' || e.name === 'unused') continue;
      readAllFiles(full, list);
    } else {
      list.push(full);
    }
  }
  return list;
}

const repoRoot = path.resolve(__dirname, '..');
const componentsDir = path.join(repoRoot, 'components');
if (!fs.existsSync(componentsDir)) {
  console.error('No components directory found');
  process.exit(1);
}

const compFiles = readAllFiles(componentsDir).filter(f => /\.tsx?$/.test(f));
const allFiles = readAllFiles(repoRoot).filter(f => /\.(js|ts|jsx|tsx)$/.test(f));

const report = [];
for (const file of compFiles) {
  const base = path.basename(file).replace(/\.(tsx|ts|jsx|js)$/, '');
  // count occurrences of base in all files except its own path
  let count = 0;
  for (const f of allFiles) {
    if (f === file) continue;
    const content = fs.readFileSync(f, 'utf8');
    if (content.includes(base)) count++;
  }
  if (count === 0) {
    report.push({ file, base, count });
  }
}

const outDir = path.join(repoRoot, 'unused');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir);
const reportPath = path.join(outDir, 'unused-components-report.json');
fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
console.log('Wrote report to', reportPath);
process.exit(0);
