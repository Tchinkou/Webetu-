/* Copies the web app into ./www for Capacitor (keeps repo root clean for PWA). */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const WWW = path.join(ROOT, 'www');
const ITEMS = ['index.html', 'manifest.webmanifest', 'sw.js', 'css', 'js', 'icons'];

function rmrf(p){ if (fs.existsSync(p)) fs.rmSync(p, { recursive: true, force: true }); }
function copy(src, dst){
  const st = fs.statSync(src);
  if (st.isDirectory()){
    fs.mkdirSync(dst, { recursive: true });
    for (const f of fs.readdirSync(src)) copy(path.join(src, f), path.join(dst, f));
  } else {
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(src, dst);
  }
}

rmrf(WWW);
fs.mkdirSync(WWW, { recursive: true });
for (const it of ITEMS){
  const src = path.join(ROOT, it);
  if (fs.existsSync(src)) copy(src, path.join(WWW, it));
}
console.log('www/ prepared:', fs.readdirSync(WWW).join(', '));
