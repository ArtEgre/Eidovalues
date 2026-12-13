const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
let count = 0;
for (const file of fs.readdirSync(root).filter(f => f.endsWith('.html'))) {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (/\bsrc\s*=/.test(match[1]) || /\btype\s*=\s*["'](?:application\/ld\+json|module)/.test(match[1])) continue;
    new vm.Script(match[2], { filename: file }); count++;
  }
}
console.log(`Checked ${count} inline page scripts.`);
