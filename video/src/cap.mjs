import { createRequire } from 'node:module'; const require=createRequire(import.meta.url); const {chromium}=require('playwright');
import fs from 'node:fs'; import {serve} from './serve.mjs';
fs.mkdirSync(new URL('gen/cap',import.meta.url).pathname,{recursive:true});
const s=await serve(), b=await chromium.launch(); const people=fs.readFileSync(new URL('people.js',import.meta.url).pathname,'utf8');
const BASE=`S.sound=false;S.sim=false;S.auto=false; for(const k of ['forest','minimal','retro','classic','logistics','tech']) qrCache[k]='qr-party.svg'; S.me={name:'小芸',table:'8',side:null,dept:null};
 window.FMK=(kind,frame,items,name)=>{const E=newEd(PHOTO.make(kind,960,1200),name||'小芸');E.frame=frame;E.stickers=(items||[]).map(o=>Object.assign({s:1,r:0},o));return E;};
 window.FIMG=(...a)=>compToURL(FMK(...a),1080,.93);`;
const errs=[];
async function open(view,occ,tpl,game){ const g=view==='guest'; const p=await b.newPage({viewport:g?{width:390,height:800}:{width:1280,height:720},deviceScaleFactor:g?2.5:2}); p.on('pageerror',e=>errs.push(e.message));
  await p.goto(`${s.url}/gen/party.html?full=1&occ=${occ}&tpl=${tpl}&game=${game}&view=${view}`); await p.addScriptTag({content:people}); await p.evaluate(BASE); await p.evaluate(()=>document.fonts.ready); await p.evaluate(()=>new Promise(r=>__setTimeout(r,250))); return p; }
const shot=async(p,n)=>{ await p.evaluate(()=>new Promise(r=>__setTimeout(r,120))); await p.screenshot({path:new URL(`gen/cap/${n}.png`,import.meta.url).pathname}); };
const step=async(p,n,code)=>{ await p.evaluate(code); await shot(p,n); };

const POST=(o)=>`G.cards.add(${JSON.stringify(o).replace(/"@@(.*?)@@"/g,(m,c)=>c.replace(/\\"/g,'"'))},true);`;
async function wallCards(tpl,occ,posts,after,n){ const p=await open('wall',occ,tpl,'cards'); await p.evaluate(`st.posts=[];st.pts={};st.feat=null; ${posts} G.cards.rotate=()=>{}; RW();`);
  if(after){ await step(p,n+'-before',`document.querySelector('#feat').innerHTML=''`); await p.evaluate(after+' RW();'); }
  await shot(p,n); if(after){ console.log(n, await p.evaluate(()=>{const r=document.querySelector('#feat .polaroid').getBoundingClientRect(),i=document.querySelector('#feat .polaroid img');return JSON.stringify([r.x,r.y,r.width,r.height,getComputedStyle(document.querySelector('#feat .polaroid')).transform,i.clientWidth,i.clientHeight])})); }
  await p.close(); }
const P=(name,table,cat,task,text,pts,kind,frame,items)=>POST({name,table,cat,task,text,pts,photo:`@@FIMG('${kind}','${frame}',${JSON.stringify(items||[])},'${name}')@@`});

const jobs=[
 async()=>{ // 手機：裝飾照片
  const p=await open('guest','wedding','forest','cards');
  const ED=(f,it)=>`st.card=O().cards[1]; st.gs='edit'; st.ed=FMK('selfie','${f}',${JSON.stringify(it)}); $('#guest').innerHTML=''; G.cards.guest();`;
  const ring={type:'img',key:'ring',base:230,x:235,y:320,r:-.2,s:1.12}, jm={type:'badge',key:'jm',base:320,x:850,y:1000,r:.12}, wd={type:'word',text:'永浴愛河',style:'bubble',base:92,x:640,y:345,r:-.06};
  await step(p,'g-ed0',ED('none',[])); await step(p,'g-ed1',ED('gold',[])); await step(p,'g-ed2',ED('gold',[ring])); await step(p,'g-ed3',ED('gold',[ring,jm])); await step(p,'g-ed4',ED('gold',[ring,jm,wd]));
  await step(p,'g-comp',`st.photo=FIMG('selfie','gold',${JSON.stringify([ring,jm,wd])}); st.gs='compose'; st.text='恭喜你們！要一直這麼幸福喔'; $('#guest').innerHTML=''; G.cards.guest(); $('#guest').style.transform='translateY(-92px)';`);
  console.log('send', await p.evaluate(()=>{const r=document.querySelector('#c-send').getBoundingClientRect();return JSON.stringify([r.x,r.y,r.width,r.height])}));
  const data=await p.evaluate(`FIMG('selfie','gold',${JSON.stringify([ring,jm,wd])})`); fs.writeFileSync(new URL('gen/cap/photo.jpg',import.meta.url).pathname,Buffer.from(data.split(',')[1],'base64'));
  for(const k of ['ring','bouquet','cheers','heart','bowtie']){ const u=await p.evaluate(`STK['${k}']`); fs.writeFileSync(new URL(`gen/cap/stk-${k}.txt`,import.meta.url).pathname,u); }
  const bd=await p.evaluate(`(()=>{const c=document.createElement('canvas');c.width=c.height=400;const x=c.getContext('2d');x.translate(200,200);drawBadge(x,{type:'badge',key:'jm',base:380,x:0,y:0,s:1,r:0});return c.toDataURL()})()`).catch(e=>console.log('badge',e.message)); if(bd) fs.writeFileSync(new URL('gen/cap/badge.png',import.meta.url).pathname,Buffer.from(bd.split(',')[1],'base64'));
  await step(p,'g-done',`st.last=G.cards.add({name:'小芸',table:'8',cat:'溫馨',task:'拍下今天陪你來的那個人',pts:20,photo:st.photo,text:'恭喜你們！要一直這麼幸福喔'},true); st.gs='done'; $('#guest').style.transform=''; $('#guest').innerHTML=''; G.cards.guest();`); await p.close(); },
 async()=>{ // 手機：搶答
  const p=await open('guest','wedding','forest','quiz');
  await step(p,'g-form',`S.me.name='';st.me=null;G.quiz.guest(); $('#nm').value='小芸';`);
  await step(p,'g-join',`S.me.name='小芸';st.players=BOTS.slice(1,12).map(n=>qP(n)); st.me=qP('小芸',true); st.players.push(st.me); st.phase='lobby'; G.quiz.guest();`);
  await step(p,'g-q',`st.phase='q'; st.i=0; st.me.ans=null; G.quiz.guest();`);
  for(let k=0;k<4;k++) await step(p,'g-sent'+k,`st.me.ans=${k}; st.me.at=${[1100,1900,2300,2800][k]}; G.quiz.guest();`);
  await step(p,'g-ok',`st.me.ans=0; st.me.gain=983; st.me.streak=1; st.phase='reveal'; G.quiz.guest();`);
  await step(p,'g-ok2',`st.me.gain=921; G.quiz.guest();`); await step(p,'g-no',`st.me.ans=2; G.quiz.guest();`); await p.close(); },
 ()=>wallCards('forest','wedding', P('俊宏','4','挑戰','全桌一起入鏡，喊出新人的名字','乾杯！',50,'cheers','white')+P('美玲阿姨','2','溫馨','和主桌長輩說一句祝福並合照','要一直牽手喔',20,'family','gold')+P('阿凱','6','搞笑','模仿入口婚紗照的姿勢','像嗎？',30,'couple','film'),
   P('小芸','8','溫馨','拍下今天陪你來的那個人','恭喜你們！要一直這麼幸福喔',20,'selfie','gold',[{type:'img',key:'ring',base:230,x:235,y:320,r:-.2,s:1.12},{type:'badge',key:'jm',base:320,x:850,y:1000,r:.12},{type:'word',text:'永浴愛河',style:'bubble',base:92,x:640,y:345,r:-.06}]),'w-cards'),
 ...[['forest','wedding','couple','gold',['溫馨','拍下你現在的表情，送給十週年的新人','願你們像今天一樣，一直笑著看對方'],[{type:'badge',key:'jm',base:320,x:850,y:1000,r:.1}]],
  ['minimal','wedding','selfie','white',['搞笑','模仿入口婚紗照的姿勢','十年後，記得再穿一次今天的衣服'],[{type:'badge',key:'mrmrs',base:320,x:850,y:900,r:.1}]],
  ['retro','wedding','cheers','film',['挑戰','全桌一起入鏡，喊出新人的名字','兩個人要同心，日子就會越過越甜'],[{type:'badge',key:'xi',base:300,x:830,y:950,r:.1}]],
  ['classic','weiya','team','@0',['挑戰','找三個不同部門的同事一起自拍','明年一起衝業績！'],[{type:'badge',key:'fu',base:300,x:850,y:950,r:.1}]],
  ['logistics','weiya','crew','@0',['搞笑','拍下你們這桌最像在搬貨的姿勢','使命必達！'],[{type:'badge',key:'signed',base:300,x:830,y:880,r:-.15}]],
  ['tech','weiya','geek','@0',['搞笑','和同事用手比出 </>','deploy 平安，不當機'],[{type:'badge',key:'deploy',base:300,x:830,y:930,r:-.12}]]].map(([t,o,k,f,[c,task,text],it])=>async()=>{
   const fr=f==='@0'?`'+frameIds()[0]+'`:f, N=o==='wedding'?['阿凱','美玲阿姨','俊宏']:['大頭','佩佩','Kevin'];
   const mk2=(n,tb,kind)=>POST({name:n,table:tb,cat:'溫馨',task,text:'',pts:30,photo:`@@FIMG('${kind}',frameIds()[0],[],'${n}')@@`});
   const kinds=o==='wedding'?['family','couple','cheers']:['team','crew','geek'];
   const p=await open('wall',o,t,'cards'); await p.evaluate(`st.posts=[];st.pts={};st.feat=null;`+mk2(N[0],'3',kinds[0])+mk2(N[1],'5',kinds[1])+mk2(N[2],'9',kinds[2])+POST({name:o==='wedding'?'小芸':'阿德',table:o==='wedding'?'8':'業務部',cat:c,task,text,pts:c==='挑戰'?50:30,photo:`@@FIMG('${k}',${f==='@0'?'frameIds()[0]':`'${f}'`},${JSON.stringify(it)},'${o==='wedding'?'小芸':'阿德'}')@@`})+'RW();'); await shot(p,'skin-w-'+t); await p.close();
   const g=await open('guest',o,t,'quiz'); await step(g,'skin-g-'+t,`st.players=[]; st.me=qP('小芸',true); st.players.push(st.me); st.phase='q'; st.i=0; G.quiz.guest();`); await g.close(); })
];
const q=[...jobs]; await Promise.all([0,1,2,3].map(async()=>{ while(q.length){ const j=q.shift(); try{ await j(); }catch(e){ console.log('JOB',e.message.slice(0,400)); } } }));
console.log('errs',[...new Set(errs)]); await b.close(); s.close();
