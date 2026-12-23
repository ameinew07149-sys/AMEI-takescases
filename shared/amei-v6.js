/* AMEI v6：三個服務頁共用。頁首選單、信箱、影片、現場實績、選方案加總、詢問表單。
   各頁在自己的 <script> 裡呼叫 ameiAsk({...})，價錢寫在那裡。 */
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbweo6wyVg04lpsMvAnTrt-oyDYwj8tRkamnYqd7aBKvh9dJdmUUos7W6aqUl3PQzhjH/exec";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const money = n => n.toLocaleString('en-US');
const MAIL = ['ameinew07149', 'gmail.com'].join('@');
const LINE = 'https://lin.ee/y8NnuAy';
/* 婚禮・尾牙 8 折到這天，過了自動改回原價（首頁也有同一個日期，要一起改） */
const onSale = new Date() <= new Date('2027-02-28T23:59:59+08:00');

(function(){
  const bar = $('#top'), b = $('#menu-b'), set = o => { bar.classList.toggle('open', o); b.setAttribute('aria-expanded', o); b.textContent = o ? '關閉' : '選單'; };
  b.addEventListener('click', () => set(!bar.classList.contains('open')));
  $('#nav').addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  const on = () => bar.classList.toggle('off', scrollY > 40); addEventListener('scroll', on, { passive:true }); on();
  $$('.mail-link').forEach(a => { a.href = 'mailto:' + MAIL; a.textContent = MAIL; });
  const film = $('#film');
  if (film){
    const v = $('video', film);
    $('#film-b').addEventListener('click', () => { if (!v.src) v.src = innerWidth < 820 ? v.dataset.v : v.dataset.h; film.showModal(); v.play().catch(() => {}); });
    $('.btn', film).addEventListener('click', () => film.close()); film.addEventListener('close', () => v.pause());
    film.addEventListener('click', e => { if (e.target === film) film.close(); });
  }
})();

/* 現場實績：內容在 shared/cases.js */
function ameiCases(el, page){
  el.innerHTML = CASES.filter(c => !c.pages || c.pages.includes(page)).map(c => {
    const main = c.shots.find(s => !s[3]) || c.shots[0], url = f => esc('../' + c.dir + f), [a, ...rest] = c.title.split('「');
    return `<div class="kase"><a href="${url(main[0])}" target="_blank" rel="noopener"><img src="${url(main[0])}" alt="${esc(main[1] + '：' + main[2])}" loading="lazy"></a>
      <div><h3><span>${esc(a)}</span>${rest.length ? `<span>${esc('「' + rest.join('「'))}</span>` : ''}</h3><p class="when">${esc(c.when)}，${esc(c.where.replace('・', ''))}</p><p>${esc(c.desc)}</p><p class="lead">點照片可以看大圖。QR code 和參加者的照片已經模糊處理。</p></div>
      <div class="row">${c.shots.filter(s => s !== main).map(s => `<figure style="--r:${s[3] ? .75 : 1.3333}"><a href="${url(s[0])}" target="_blank" rel="noopener"><img src="${url(s[0])}" alt="" loading="lazy"></a><figcaption><b>${esc(s[1])}</b>${esc(s[2])}</figcaption></figure>`).join('')}</div></div>`;
  }).join('');
}

/* 選方案、加總、送出。
   items：{ 代號:{ name, price, list 原價, up 有「起」, unit 單位, quote 另行報價, group 同組只能選一個, prep 先準備什麼 } }
   頁面上用 data-pick="代號" 的按鈕或勾選框 */
function ameiAsk(P){
  const I = P.items, picked = new Map(), form = $('#req'), f = n => form.elements[n];
  for (const k in I){ const t = I[k]; if (t.list && !onSale){ t.price = t.list; } }
  const total = () => {
    let n = 0, up = false, q = false; picked.forEach((c, k) => { n += I[k].price * c; up = up || !!I[k].up; q = q || !!I[k].quote; });
    return (n ? 'NT$' + money(n) + (up ? ' 起' : '') : '') + (q ? (n ? '，' : '') + '部分另外報價' : '');
  };
  const priceText = (k, c) => I[k].quote ? '另行報價' : money(I[k].price * c) + (I[k].up ? ' 起' : '');
  let ask = false;
  function draw(){
    $$('[data-pick]').forEach(b => {
      const k = b.dataset.pick, on = picked.has(k);
      if (b.type === 'checkbox') b.checked = on; else { b.setAttribute('aria-pressed', on); b.textContent = on ? '已選，再按取消' : '選這個'; b.closest('.pl')?.classList.toggle('on', on); }
      const li = b.closest('li'); if (!li || I[k].unit !== '場') return; let q = $('.qty', li);
      if (on && !q){ q = document.createElement('div'); q.className = 'qty'; q.innerHTML = `<button type="button" data-q="-1" aria-label="少一場">-</button><output></output><button type="button" data-q="1" aria-label="多一場">+</button>場`; q.dataset.k = k; li.append(q); }
      if (q) on ? $('output', q).textContent = picked.get(k) : q.remove();
    });
    const n = picked.size, t = total(), prep = [...new Set([...picked.keys()].flatMap(k => (I[k].prep || '').split('、')).filter(Boolean))];
    $('#m-list').innerHTML = [...picked].map(([k, c]) => `<li><span>${esc(I[k].name)}${c > 1 ? ' × ' + c : ''}</span><b>${priceText(k, c)}</b></li>`).join('');
    $('#m-none').hidden = n > 0; $('#m-sum').hidden = !n; $('#m-total').textContent = t; $('#m-tip').hidden = !prep.length; $('#m-tip').textContent = '先找好這些，回覆會比較快：' + prep.join('、') + '。';
    $('#n-top').textContent = $('#d-n').textContent = n; $('#n-top').hidden = !n; $('#d-t').textContent = t; $('#dock').classList.toggle('on', n > 0 && !ask);
  }
  const toggle = (k, only) => { if (picked.has(k) && !only) picked.delete(k); else { if (I[k].group) [...picked.keys()].forEach(x => { if (I[x].group === I[k].group) picked.delete(x); }); picked.set(k, 1); } draw(); };
  document.addEventListener('click', e => {
    const b = e.target.closest('button[data-pick]'); if (b) return toggle(b.dataset.pick);
    const a = e.target.closest('[data-want]'); if (a) return toggle(a.dataset.want, true);
    const q = e.target.closest('[data-q]'); if (q){ const k = q.parentNode.dataset.k, c = picked.get(k) + +q.dataset.q; c < 1 ? picked.delete(k) : picked.set(k, Math.min(c, 30)); draw(); }
  });
  document.addEventListener('change', e => { if (e.target.matches('input[data-pick]')) toggle(e.target.dataset.pick); });
  if (!onSale) $$('[data-sale]').forEach(e => e.hidden = true);
  $$('[data-price]').forEach(e => { const t = I[e.dataset.price]; e.innerHTML = (t.list && onSale ? `<s>原價 ${money(t.list)}</s>` : '') + money(t.price) + (t.up || t.unit ? ` <small>${t.up ? '起' : ''}${t.unit ? '／' + t.unit : ''}</small>` : ''); });

  const text = () => [
    picked.size ? '想詢問：\n' + [...picked].map(([k, c]) => `・${I[k].name}${c > 1 ? ' × ' + c : ''}　${I[k].quote ? '另行報價' : 'NT$' + priceText(k, c)}`).join('\n') + '\n大約 ' + total() : '',
    ...P.extra.map(([n, l]) => f(n).value ? l + '：' + f(n).value : ''), f('need').value.trim() ? '補充：' + f('need').value.trim() : ''].filter(Boolean).join('\n');
  const msg = $('.form-msg', form), btn = $('[type=submit]', form), say = (t, c) => { msg.textContent = t; msg.className = 'form-msg ' + c; };
  let opened = Date.now(), wait = 0;
  $('#copy').addEventListener('click', async () => {
    if (!text()) return say('先選一項，或在補充欄寫幾個字。', 'err');
    try { await navigator.clipboard.writeText('你好，我從網站來的。\n' + text()); say('複製好了，在 LINE 對話框貼上就可以送出。', 'ok'); window.open(LINE, '_blank', 'noopener'); }
    catch(_) { say('', 'err'); msg.innerHTML = `這個瀏覽器不能自動複製，請<a class="txt" href="${LINE}" target="_blank" rel="noopener">打開 LINE</a> 直接告訴我。`; }
  });
  form.addEventListener('submit', async e => {
    e.preventDefault(); if (btn.disabled) return;
    if (Date.now() < wait) return say('剛剛已經送出過了，請稍候一分鐘再送。', 'err');
    const name = f('name').value.trim(), email = f('email').value.trim(), contact = f('contact').value.trim();
    if (!name){ say('還沒寫怎麼稱呼你。', 'err'); return f('name').focus(); }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)){ say('Email 格式不正確，請再確認一次。', 'err'); return f('email').focus(); }
    if (!picked.size && !f('need').value.trim()){ say('先選一項，或在補充欄寫幾個字。', 'err'); return f('need').focus(); }
    const need = text(), fd = new FormData();
    for (const [k, v] of Object.entries({ name, email, contact, service:P.service(form), need, website:f('website').value, ts:String(opened), source:P.source, message:need + (contact ? '\n其他聯絡方式：' + contact : '') })) fd.append(k, v);
    btn.disabled = true; say('傳送中…', '');
    try {
      const r = await fetch(SCRIPT_URL, { method:'POST', body:fd }); let j = null; try { j = await r.json(); } catch(_) {}
      if (j && j.ok === false) return say(j.error || '傳送失敗，請稍後再試。', 'err');
      form.reset(); picked.clear(); draw(); opened = Date.now(); wait = Date.now() + 60000; say('訊息已送達，我會在 1–2 個工作天內回覆你。', 'ok');
    } catch(_) { say('傳送失敗。請檢查網路後再試一次，或直接來信 ' + MAIL + '。', 'err'); }
    finally { btn.disabled = false; }
  });
  new IntersectionObserver(es => { ask = es[0].isIntersecting; draw(); }).observe($('#ask'));
  draw(); return { toggle };
}
