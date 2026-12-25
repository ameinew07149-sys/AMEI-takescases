// 由網站上現行的 demo 產生「影片用」版本：時間、亂數、計時器全部交給影片時間軸控制。
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const QR = require('qrcode');
const here = path.dirname(new URL(import.meta.url).pathname);
const site = process.env.SITE || path.join(here, '../..');
const out = path.join(here, 'gen'); fs.mkdirSync(out, { recursive: true });

const freeze = `<script>
(function(){
  var q=new URLSearchParams(location.search), s=(+(q.get('seed')||7))>>>0;
  Math.random=function(){ s=(s+0x6D2B79F5)>>>0; var t=s; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; };
  window.__now=0; performance.now=function(){return window.__now;};
  window.__raf=[]; window.requestAnimationFrame=function(f){window.__raf.push(f);return window.__raf.length;}; window.cancelAnimationFrame=function(){};
  window.__setTimeout=window.setTimeout; window.setTimeout=function(){return 0;}; window.setInterval=function(){return 0;};
  window.AudioContext=undefined; window.webkitAudioContext=undefined;
})();
</script>`;
const stripFonts = h => h.replace(/<link[^>]*(googleapis|gstatic)[^>]*>/g, '');

// ---- 婚禮／尾牙 demo ----
let party = stripFonts(fs.readFileSync(`${site}/party/demo.html`, 'utf8'));
party = party.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/, '')
  .replace('<head>', '<head>' + freeze)
  .replace('</head>', `<style>
  *,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent}
  html,body{overflow:hidden!important;margin:0!important;padding:0!important}
  .occ-tabs,.topbar,.wall-bar,.view-note,#toast,.hostbar{display:none!important}
  main{padding:0!important;margin:0!important;max-width:none!important}
  #wall{position:fixed!important;inset:0;width:100vw!important;height:100vh!important;max-width:none!important;border-radius:0!important;aspect-ratio:auto!important}
  #phone{position:fixed!important;inset:0;max-width:none!important;border:0!important;border-radius:0!important;min-height:0!important}
  .g-stage,.ed{min-height:100vh!important}
  .w-join small{letter-spacing:.02em}
  </style></head>`)
  .replaceAll('展示用示意連結', '不用下載 App');
fs.writeFileSync(`${out}/party.html`, party);

// ---- 活動互動 demo ----
for (const f of ['app', 'tour', 'quiz', 'survey']) {
  let h = stripFonts(fs.readFileSync(`${site}/seaside/${f}.html`, 'utf8'));
  h = h.replace('<head>', '<head>' + freeze)
    .replace('</head>', `<style>*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent}
    html,body{overflow:hidden!important} ::-webkit-scrollbar{display:none} .toast{display:none!important} .demo{display:none!important}</style></head>`);
  fs.writeFileSync(`${out}/${f}.html`, h);
}
for (const f of ['kit.js', 'kit.css']) fs.copyFileSync(`${site}/seaside/${f}`, `${out}/${f}`);
fs.copyFileSync(require.resolve('gsap/dist/gsap.min.js'), `${out}/gsap.min.js`);
fs.copyFileSync(`${site}/shared/amei-icon.svg`, `${out}/amei-icon.svg`);

// ---- 真的掃得到的 QR code ----
const base = 'https://ameinew07149-sys.github.io/AMEI-takescases/';
const mk = async (n, url, dark, light) => fs.writeFileSync(`${out}/${n}.svg`, await QR.toString(url, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark, light } }));
await mk('qr-party', base + 'party/', '#1b1410', '#ffffff');
await mk('qr-seaside', base + 'seaside/', '#22313A', '#ffffff');
console.log('built', fs.readdirSync(out).join(' '));
