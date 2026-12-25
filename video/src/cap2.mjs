import { createRequire } from 'node:module'; const require=createRequire(import.meta.url); const {chromium}=require('playwright');
import fs from 'node:fs'; import {serve} from './serve.mjs';
const dir=new URL('gen/cap/',import.meta.url).pathname; fs.mkdirSync(dir,{recursive:true});
const s=await serve(), b=await chromium.launch(); const people=fs.readFileSync(new URL('people.js',import.meta.url).pathname,'utf8'); const errs=[];
async function open(f){ const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2.5}); const p=await c.newPage(); p.on('pageerror',e=>errs.push(f+' '+e.message)); await p.clock.setFixedTime(new Date('2026-11-21T16:40:00+08:00'));
  await p.goto(`${s.url}/gen/${f}`); await p.addScriptTag({content:people}); await p.evaluate(()=>document.fonts.ready); await wait(p,250); return p; }
const wait=(p,ms)=>p.evaluate(ms=>new Promise(r=>__setTimeout(r,ms)),ms);
const shot=async(p,n)=>{ await wait(p,120); await p.screenshot({path:`${dir}${n}.png`}); };
const step=async(p,n,code)=>{ await p.evaluate(code); await shot(p,n); };
const save=(n,d)=>fs.writeFileSync(dir+n,Buffer.from(d.split(',')[1],'base64'));
const jobs=[
 async()=>{ const p=await open('app.html?t=sea&full=1'); await shot(p,'s-cover-sea'); await step(p,'s-c0',`document.querySelector('#go').click()`);
  const L=[['wuyu','烏金'],['pipi','琵琶'],['sampan','竹筏']];
  for(let i=0;i<3;i++){ const [id,code]=L[i];
    await step(p,`s-c${i+1}a`,`var q=document.querySelector('#code-${id}'); q.value='${code[0]}'; q.focus(); var cy=q.closest('.card').getBoundingClientRect(); var ap=document.querySelector('.app'); var ty=Math.min(0,430-(cy.top-(window.__ty||0))); `);
    await step(p,`s-c${i+1}b`,`q.value='${code}'`);
    console.log(id, await p.evaluate(`(()=>{const f=q.closest('form'),r=f.querySelector('button').getBoundingClientRect(),c=q.closest('.card').querySelector('img').getBoundingClientRect();return JSON.stringify({btn:[r.x+r.width/2,r.y+r.height/2],img:[c.x,c.y,c.width]})})()`));
    await step(p,`s-c${i+1}`,`q.closest('form').querySelector('button').click()`); }
  // 剪貼簿：放照片、貼貼紙、寫標題
  await p.evaluate(`document.querySelector('#toBook').click()`);
  await p.evaluate(async()=>{ const c=PHOTO.make('market',1200,1500); const bl=await new Promise(r=>c.toBlob(r,'image/jpeg',.92)); const dt=new DataTransfer(); dt.items.add(new File([bl],'a.jpg',{type:'image/jpeg'})); const f=document.querySelector('#file'); f.files=dt.files; f.dispatchEvent(new Event('change')); });
  await wait(p,700); await shot(p,'s-book0');
  const pos=[[.2,.2,-.18],[.84,.24,.14],[.8,.86,-.08]];
  for(let i=0;i<3;i++){ const [x,y,r]=pos[i]; await p.evaluate(`(()=>{const seq=[${(x-.3)/.4},${(y-.55)/.3},${r/.5+.5}];const o=Math.random;let k=0;Math.random=()=>seq[k++%3];document.querySelectorAll('#tray button')[${i}].click();Math.random=o;})()`); await shot(p,'s-book'+(i+1)); }
  await step(p,'s-book4',`var c=document.querySelector('#caption'); c.value='今天的海風很好'; c.dispatchEvent(new Event('input'))`);
  await p.evaluate(`document.querySelector('#toBottle').click()`); await p.evaluate(`document.querySelectorAll('.steps span')[3].click()`); await wait(p,900);
  await shot(p,'s-final'); const d=await p.evaluate(`document.querySelector('#out').src`); save('s-card.jpg',d);
 },
 ...['farm','street','lantern'].map(t=>async()=>{ const p=await open(`app.html?t=${t}&full=1`); await shot(p,'s-cover-'+t); await p.evaluate(`document.querySelector('#go').click()`);
   for(const n of [0,1]) await p.evaluate(`(()=>{const f=document.querySelectorAll('form.unlock')[0]; const cd=f.parentElement.querySelector('.demo').textContent.split('：')[1]; f.querySelector('input').value=cd; f.querySelector('button').click();})()`);
   await shot(p,'s-collect-'+t); }),
 async()=>{ const p=await open('tour.html?full=1'); await p.evaluate(`document.querySelector('#go').click()`);
   const go=async i=>p.evaluate(`document.querySelectorAll('#stops > *')[${i}].click(); document.querySelector('#code').value=['騎樓','甘泉'][${i}]; document.querySelector('#checkForm button').click(); document.querySelector('#back').click()`); await go(0); await go(1); await shot(p,'m-tour'); await p.evaluate(`document.querySelectorAll('#stops > *')[1].click()`); await shot(p,'m-tour2'); },
 async()=>{ const p=await open('quiz.html?full=1'); await p.evaluate(`document.querySelector('#nm').value='第 2 組'; document.querySelector('#nm').dispatchEvent(new Event('input')); document.querySelector('#go').click(); document.querySelectorAll('#grid > *')[0].click(); document.querySelector('#gateCode').value='金黃'; document.querySelector('#gateForm button').click()`); await shot(p,'m-quiz0'); await p.evaluate(`document.querySelectorAll('#opts button')[1].click()`); await shot(p,'m-quiz'); },
 async()=>{ const p=await open('survey.html?full=1'); await p.evaluate(`document.querySelector('#go').click()`); await shot(p,'m-survey0');
   await p.evaluate(`(()=>{for(let k=0;k<8;k++){const st=document.querySelectorAll('#qcard button'); if(!st.length)break; const n=document.querySelector('#pn').textContent; (st[4]||st[0]).click(); document.querySelector('#next').click();} document.querySelector('#next').click();})()`); await shot(p,'m-survey'); }
];
for(const [i,k,cap,codes] of [[1,'selfie','吃到最好吃的烏魚子',['烏金','琵琶','竹筏']],[2,'family','帶阿公阿嬤逛市集',['烏金','平安']],[3,'crew','下次還要再來',['琵琶','竹筏','平安','烏金']]]) jobs.push(async()=>{
  const p=await open('app.html?t=sea&full=1'); await p.evaluate(`document.querySelector('#go').click()`);
  for(const code of codes) await p.evaluate(c=>{ for(const f of document.querySelectorAll('form.unlock')) if(f.parentElement.querySelector('.demo').textContent.endsWith(c)){ f.querySelector('input').value=c; f.querySelector('button').click(); break; } },code);
  await p.evaluate(`document.querySelector('#toBook').click()`);
  await p.evaluate(async k=>{ const c=PHOTO.make(k,1200,1500); const bl=await new Promise(r=>c.toBlob(r,'image/jpeg',.92)); const dt=new DataTransfer(); dt.items.add(new File([bl],'a.jpg',{type:'image/jpeg'})); const f=document.querySelector('#file'); f.files=dt.files; f.dispatchEvent(new Event('change')); },k); await wait(p,700);
  const n=await p.evaluate(`document.querySelectorAll('#tray button').length`), pos=[[.2,.2,-.18],[.82,.18,.14],[.82,.86,-.08],[.18,.86,.1]];
  for(let j=0;j<n;j++){ const [x,y,r]=pos[j]; await p.evaluate(`(()=>{const seq=[${(x-.3)/.4},${(y-.55)/.3},${r/.5+.5}];const o=Math.random;let k=0;Math.random=()=>seq[k++%3];document.querySelectorAll('#tray button')[${j}].click();Math.random=o;})()`); }
  await p.evaluate(c=>{const e=document.querySelector('#caption');e.value=c;e.dispatchEvent(new Event('input'));},cap);
  await p.evaluate(`document.querySelector('#toBottle').click(); document.querySelectorAll('.steps span')[3].click()`); await wait(p,900); save('s-card'+i+'.jpg',await p.evaluate(`document.querySelector('#out').src`)); });
const q=[...jobs]; await Promise.all([0,1,2,3].map(async()=>{ while(q.length){ const j=q.shift(); try{ await j(); }catch(e){ console.log('JOB',e.message.slice(0,300)); } } }));
console.log('errs',[...new Set(errs)]); await b.close(); s.close();
