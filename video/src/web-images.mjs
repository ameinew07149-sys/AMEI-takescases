// 產生網站用的圖：婚禮尾牙頁 f1–f4 與 styles/*，活動互動頁 mode/*。
// 先跑過 build.mjs、cap.mjs、cap2.mjs，再執行：node web-images.mjs <網站根目錄>
import { createRequire } from 'node:module'; const require = createRequire(import.meta.url); const { chromium } = require('playwright');
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { serve } from './serve.mjs';
const here = path.dirname(new URL(import.meta.url).pathname), site = process.argv[2] || path.join(here, '../..'), cap = `${here}/gen/cap`;
const s = await serve(), b = await chromium.launch(), people = fs.readFileSync(`${here}/people.js`, 'utf8'), errs = [];
const wait = (p, ms = 150) => p.evaluate(ms => new Promise(r => (window.__setTimeout || setTimeout)(r, ms)), ms);
async function open(url, w, h, dpr, before) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, timezoneId: 'Asia/Taipei' }), p = await c.newPage(); p.on('pageerror', e => errs.push(url + ' ' + e.message));
  await p.clock.setFixedTime(new Date('2026-11-21T19:20:00+08:00')); if (before) await p.addInitScript(before);
  await p.goto(`${s.url}/${url}`); await p.evaluate(() => document.fonts.ready); await wait(p, 250); return p;
}
const shot = async (p, n, o = {}) => { await wait(p); await p.screenshot({ path: `${cap}/${n}.png`, ...o }); };
const data = async (p, n) => fs.writeFileSync(`${cap}/${n}.jpg`, Buffer.from((await p.evaluate(() => document.querySelector('#out').src)).split(',')[1], 'base64'));
const BASE = `S.sound=false;S.sim=false;S.auto=false; for(const k of ['forest','minimal','retro','classic','logistics','tech']) qrCache[k]='qr-party.svg'; S.me={name:'小芸',table:'8',side:null,dept:null}; window.FIMG=(k,f,n)=>{const E=newEd(PHOTO.make(k,960,1200),n);E.frame=f;return compToURL(E,700,.9);};`;
const party = async (view, game, w, h, dpr) => { const p = await open(`gen/party.html?full=1&occ=wedding&tpl=forest&game=${game}&view=${view}`, w, h, dpr); await p.addScriptTag({ content: people }); await p.evaluate(BASE); return p; };
const LIT = `st.mode='rainbow'; st.t0=0; st.dots.forEach((d,i)=>d.on=i%14!==0);`;

const jobs = [
  async () => { const p = await party('ctrl', 'cards', 1100, 620, 1.5); await p.evaluate(`st.posts=[];st.pts={}; [['小芸','selfie','gold'],['俊宏','cheers','white'],['美玲阿姨','family','gold'],['阿凱','couple','film']].forEach(([n,k,f])=>G.cards.add({name:n,table:'8',cat:'溫馨',task:'拍下今天陪你來的那個人',text:'恭喜你們！',pts:20,photo:FIMG(k,f,n)},true)); renderCtrl(); document.querySelector('#ctrl .ctrl-grid').scrollIntoView();`); await p.evaluate(`(()=>{const r=[...document.querySelectorAll('#ctrl .panel')].slice(2); window.scrollTo(0,0); document.querySelector('#ctrl').style.marginTop='-'+(r[0].getBoundingClientRect().top-10)+'px';})()`); await shot(p, 'web-ctrl-cards'); },
  async () => { const p = await party('ctrl', 'quiz', 1100, 620, 1.5); await p.evaluate(`st.players=BOTS.slice(0,9).map((n,i)=>Object.assign(qP(n),{score:3200-i*260})); st.phase='reveal'; st.i=0; renderCtrl(); (()=>{const r=[...document.querySelectorAll('#ctrl .panel')].slice(2); document.querySelector('#ctrl').style.marginTop='-'+(r[0].getBoundingClientRect().top-10)+'px';})()`); await shot(p, 'web-ctrl-quiz'); },
  async () => { const p = await party('ctrl', 'light', 1100, 620, 1.5); await p.evaluate(LIT + `renderCtrl(); (()=>{const r=[...document.querySelectorAll('#ctrl .panel')].slice(2); document.querySelector('#ctrl').style.marginTop='-'+(r[0].getBoundingClientRect().top-10)+'px';})()`); await shot(p, 'web-ctrl-light'); },
  async () => { const p = await party('wall', 'light', 1280, 720, 2); await p.evaluate(LIT + `RW(); G.light.cnt(); G.light.frame(1400);`); await shot(p, 'web-w-light'); },
  async () => { const p = await party('guest', 'light', 390, 800, 2.5); await p.evaluate(`st.mode='rainbow'; st.t0=0; st.my.on=true; G.light.guest(); document.querySelector('#g-light').style.minHeight='100vh'; G.light.frame(1400);`); await shot(p, 'web-g-light'); },
  async () => { const p = await party('guest', 'cards', 390, 800, 2.5); await p.evaluate(`st.posts=[];st.pts={}; [['俊宏',50],['美玲阿姨',20],['阿凱',30]].forEach(([n,p])=>G.cards.add({name:n,table:'4',cat:'溫馨',task:'',text:'',pts:p,photo:''},true)); st.last=G.cards.add({name:'小芸',table:'8',cat:'溫馨',task:'拍下今天陪你來的那個人',pts:20,photo:'cap/photo.jpg',text:'恭喜你們！要一直這麼幸福喔'},true); st.gs='done'; G.cards.guest();`); await wait(p, 400); await shot(p, 'web-g-done'); },
  async () => { const p = await party('wall', 'quiz', 1280, 720, 2); await p.evaluate(`st.players=BOTS.slice(0,12).map(n=>qP(n)); st.i=0; [0,1,0,2,0,0,0,3,0,1,0,0].forEach((a,i)=>{st.players[i].ans=a;}); st.phase='reveal'; RW();`); await shot(p, 'web-w-quiz'); },
  // 四種用途：封面用網頁示範版（訪客實際會看到的樣子）
  ...[['market', 'app.html?t=sea'], ['tour', 'tour.html'], ['quiz', 'quiz.html'], ['survey', 'survey.html']].map(([n, u]) => async () => { const p = await open('gen/' + u, 390, 844, 2); await shot(p, 'web-cover-' + n); }),
  async () => { const p = await open('gen/tour.html?full=1', 390, 844, 2); await p.evaluate(`document.querySelector('#go').click()`); for (const [i, c] of ['騎樓', '甘泉', '百年', '祝壽', '點燈'].entries()) await p.evaluate(([i, c]) => { document.querySelectorAll('#stops > *')[i].click(); document.querySelector('#code').value = c; document.querySelector('#checkForm button').click(); document.querySelector('#back').click(); }, [i, c]); await p.evaluate(() => { document.querySelector('#toCert').click(); document.querySelector('#nm').value = '小芸'; document.querySelector('#makeCert').click(); }); await wait(p, 900); await data(p, 'web-card-tour'); },
  async () => { const p = await open('gen/quiz.html?full=1', 390, 844, 2); await p.evaluate(() => { const n = document.querySelector('#nm'); n.value = '第 2 組'; n.dispatchEvent(new Event('input')); document.querySelector('#go').click(); }); for (const [i, [c, a]] of [['金黃', 1], ['跟班', 1], ['遮日', 1], ['當季', 1], ['夜光', 1]].entries()) { await p.evaluate(([i, c, a]) => { document.querySelectorAll('#grid > *')[i].click(); document.querySelector('#gateCode').value = c; document.querySelector('#gateForm button').click(); __now += 2600 + i * 900; document.querySelectorAll('#opts button')[a].click(); document.querySelector('#back').click(); }, [i, c, a]); } await p.evaluate(() => document.querySelector('#toResult').click()); await wait(p, 900); await data(p, 'web-card-quiz'); },
  async () => { const p = await open('gen/survey.html?full=1', 390, 693, 2.6, `localStorage.setItem('survey-lantern-v1',JSON.stringify({a:{sat:5},step:0,prize:{n:'頭獎',p:'在地伴手禮禮盒',code:'LT-K7Q2',at:Date.now()}}))`); await p.evaluate(`document.querySelector('#go').click()`); await p.evaluate(`document.querySelector('.thanks')?.remove(); document.querySelector('#reset')?.remove(); window.scrollTo(0,0)`); await shot(p, 'web-card-survey'); },
];
const q = [...jobs]; await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) { const j = q.shift(); try { await j(); } catch (e) { errs.push('JOB ' + e.message.slice(0, 300)); } } }));

// 合成圖
const out = `${here}/gen/web`; fs.mkdirSync(out, { recursive: true });
const pg = await open('web-images.html', 1400, 868, 1.5); await pg.evaluate(() => window.READY);
for (const [id, h] of [['f1', 868], ['f2', 868], ['f3', 868], ['f4', 847]]) await (await pg.$('#' + id)).screenshot({ path: `${out}/${id}.png` });
await b.close(); s.close(); if (errs.length) { console.log(errs.join('\n')); process.exit(1); }

const conv = (src, dst, geo, ql = 84) => { fs.mkdirSync(path.dirname(dst), { recursive: true }); execFileSync('convert', [src, '-resize', geo, '-quality', String(ql), dst]); return `${path.relative(site, dst)} ${(fs.statSync(dst).size / 1024).toFixed(0)}KB`; };
const L = []; const P = `${site}/party/img`, M = `${site}/seaside/img/mode`;
for (const k of ['f1', 'f2', 'f3']) L.push(conv(`${out}/${k}.png`, `${P}/${k}.webp`, '1400x868!')); L.push(conv(`${out}/f4.png`, `${P}/f4.webp`, '1400x847!'));
for (const k of ['forest', 'minimal', 'retro', 'classic', 'logistics', 'tech']) { L.push(conv(`${cap}/skin-w-${k}.png`, `${P}/styles/${k}_wall.webp`, '1100x619!')); L.push(conv(`${cap}/skin-g-${k}.png`, `${P}/styles/${k}_guest.webp`, '360x737!')); }
for (const k of ['market', 'tour', 'quiz', 'survey']) { L.push(conv(`${cap}/web-cover-${k}.png`, `${M}/${k}-cover.webp`, '585x1266!')); L.push(conv(k === 'market' ? `${cap}/s-card.jpg` : k === 'survey' ? `${cap}/web-card-survey.png` : `${cap}/web-card-${k}.jpg`, `${M}/${k}-card.webp`, '450x800!')); }
console.log(L.join('\n'));
