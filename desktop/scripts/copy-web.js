// Copies the website files into desktop/app so the installer ships the game itself.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', '..'), out = path.join(__dirname, '..', 'app');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const f of ['index.html']) fs.copyFileSync(path.join(root, f), path.join(out, f));
for (const d of ['css', 'js', 'icons', 'fonts']) fs.cpSync(path.join(root, d), path.join(out, d), { recursive: true });
// Keep the installer version in step with the game version (js/version.js).
const ver = /VERSION = '([\d.]+)'/.exec(fs.readFileSync(path.join(root, 'js', 'version.js'), 'utf8'));
if (ver) {
  const pj = path.join(__dirname, '..', 'package.json'), j = JSON.parse(fs.readFileSync(pj, 'utf8'));
  if (j.version !== ver[1]) { j.version = ver[1]; fs.writeFileSync(pj, JSON.stringify(j, null, 2) + '\n'); }
}
console.log('Copied web files to', out);
