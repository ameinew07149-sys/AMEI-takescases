// 抽幾個時間點出靜態畫面檢查：node stills.mjs a out.png 0.4,1.2,...
import { createRequire } from 'node:module'; const require = createRequire(import.meta.url); const { chromium } = require('playwright');
import { serve } from './serve.mjs'; import { execFileSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const [, , film, out, times, cols = '3', w = '960'] = process.argv; const T = times.split(',').map(Number);
const dir = fs.mkdtempSync(path.join(path.dirname(out), 'st-')); const s = await serve(), b = await chromium.launch(); const files = T.map((t, i) => `${dir}/${String(i).padStart(3, '0')}.png`);
let next = 0; const errs = new Set();
await Promise.all([0, 1, 2].slice(0, Math.min(3, T.length)).map(async () => {
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => errs.add(e.message)); p.on('console', m => m.type() !== 'warning' && errs.add('[c] ' + m.text()));
  await p.goto(`${s.url}/${film}.html`); await p.evaluate(() => window.READY);
  while (next < T.length) { const i = next++; await p.evaluate(t => FILM.seek(t), T[i]); await p.screenshot({ path: files[i] }); }
}));
await b.close(); s.close(); console.log([...errs].join('\n').slice(0, 1500));
if (T.length === 1) fs.copyFileSync(files[0], out); else execFileSync('montage', [...files, '-tile', `${cols}x`, '-geometry', `${w}x+4+4`, '-background', '#444', out]);
