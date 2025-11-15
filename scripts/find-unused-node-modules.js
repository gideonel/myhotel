const fs = require('fs');
const path = require('path');

const root = process.cwd();
const pkgPath = path.join(root, 'package.json');
if (!fs.existsSync(pkgPath)) {
  console.error('package.json not found in', root);
  process.exit(2);
}

const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
const deps = Object.assign({}, pkg.dependencies || {}, pkg.devDependencies || {});
const depNames = Object.keys(deps);

function walk(dir, files = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (['node_modules', '.next', '.git', 'unused', 'dist', 'build', 'out'].includes(e.name)) continue;
      walk(full, files);
    } else {
      if (/\.(js|ts|jsx|tsx|mjs|cjs|json)$/.test(e.name)) files.push(full);
    }
  }
  return files;
}

const files = walk(root);
// also include package.json content itself for script-based usage
files.push(pkgPath);

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const usage = {};
for (const d of depNames) usage[d] = { used: false, matches: [] };

for (const file of files) {
  let content = '';
  try { content = fs.readFileSync(file, 'utf8'); } catch (e) { continue; }

  for (const d of depNames) {
    if (usage[d].used) continue;
    const nameEsc = escapeRegex(d);
    // match import ... from 'dep'  or import 'dep'  or require('dep')  or any string literal 'dep' (for CLI calls)
    const re = new RegExp("(?:from\\s+['\"`]" + nameEsc + "(?:/|['\"`])|require\\(\\s*['\"`]" + nameEsc + "(?:/|['\"`])|import\\s+['\"`]" + nameEsc + "(?:/|['\"`])|['\"`]" + nameEsc + "['\"`])", 'm');
    if (re.test(content)) {
      usage[d].used = true;
      usage[d].matches.push(file);
    }
  }
}

const unused = Object.keys(usage).filter(k => !usage[k].used);

const report = {
  generatedAt: new Date().toISOString(),
  totalDependencies: depNames.length,
  unusedCount: unused.length,
  unusedDependencies: unused,
  details: usage,
};

const outDir = path.join(root, 'unused');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir);
const outPath = path.join(outDir, 'unused-node-modules-report.json');
fs.writeFileSync(outPath, JSON.stringify(report, null, 2), 'utf8');

console.log('Wrote node modules usage report to', outPath);
console.log(`${unused.length} of ${depNames.length} dependencies appear unused (best-effort).`);
process.exit(0);
