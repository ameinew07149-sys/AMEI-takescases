// 逐格算圖：node render.mjs <a|b> <輸出資料夾> [fps] [起秒] [迄秒]
import { createRequire } from 'node:module'; const require = createRequire(import.meta.url); const { chromium } = require('playwright');
import { serve } from './serve.mjs'; import fs from 'node:fs';
const [, , film, dir, fpsS = '60', t0 = '0', t1 = '30'] = process.argv; const fps = +fpsS, a = Math.round(+t0 * fps), z = Math.round(+t1 * fps);
fs.mkdirSync(dir, { recursive: true }); const s = await serve(); const N = 4, errs = new Set(); let next = a, done = 0; const CH = 30, began = Date.now();
await Promise.all(Array.from({ length: N }, async (_, k) => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', e => errs.add(e.message)); await p.goto(`${s.url}/${film}.html`); const sfx = await p.evaluate(() => window.READY); if (k === 0) fs.writeFileSync(`${dir}/sfx.json`, JSON.stringify(sfx));
  while (next < z) { const from = next; next += CH; for (let i = from; i < Math.min(z, from + CH); i++) { await p.evaluate(t => FILM.seek(t), i / fps); await p.screenshot({ path: `${dir}/${String(i).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 97 }); done++; } }
  await b.close();
}));
s.close(); console.log(film, done, 'frames', ((Date.now() - began) / 1000).toFixed(1) + 's', [...errs].join(' | '));
