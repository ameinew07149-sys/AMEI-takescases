/* 共用：時間軸、逐字標題、手機、漣漪、手指 */
window.FILM = (() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const tl = gsap.timeline({ paused: true }); const shots = [], draws = [], sfx = [];
  const shot = (id, a, b) => shots.push({ el: $('#' + id), a, b });
  const draw = (a, b, fn) => draws.push({ a, b, fn });
  const S = (t, name, v = 1) => sfx.push([+t.toFixed(4), name, v]);
  function seek(t) {
    for (const s of shots) s.el.style.display = (t >= s.a && t < s.b) ? 'block' : 'none';
    tl.time(t, false);
    for (const d of draws) if (t >= d.a && t < d.b) d.fn(t);
  }
  // 逐字拆開
  function split(el) {
    if (el._c) return el._c; const out = [];
    const walk = n => [...n.childNodes].forEach(ch => {
      if (ch.nodeType === 3) {
        const f = document.createDocumentFragment();
        for (const g of ch.textContent) {
          if (g === ' ') { f.append(' '); continue; }
          const m = document.createElement('span'); m.className = 'm'; const c = document.createElement('span'); c.className = 'c'; c.textContent = g; m.append(c); f.append(m); out.push(c);
        }
        ch.replaceWith(f);
      } else if (ch.nodeType === 1 && ch.tagName !== 'BR') walk(ch);
    });
    walk(el); return el._c = out;
  }
  function kin(sel, t, { st = .035, d = .5, out, od = .26 } = {}) {
    const el = typeof sel === 'string' ? $(sel) : sel, c = split(el);
    tl.fromTo(c, { yPercent: 125, rotation: 8 }, { yPercent: 0, rotation: 0, duration: d, ease: 'power4.out', stagger: st, immediateRender: true }, t);
    if (out != null) tl.to(c, { yPercent: -125, duration: od, ease: 'power3.in', stagger: .012 }, out);
  }
  function pop(sel, t, { from = .4, d = .45, ease = 'back.out(2.2)', ...x } = {}) {
    tl.fromTo(sel, { scale: from, opacity: 0, ...x }, { scale: 1, opacity: 1, x: 0, y: 0, rotation: 0, duration: d, ease, immediateRender: true }, t);
  }
  // 手機畫面切換：[[秒數, 選擇器], ...]
  const seq = (host, list) => list.forEach(([t, sel], i) => { const el = $(sel, host); tl.set(el, { opacity: i ? 0 : 1 }, 0); if (i) tl.set(el, { opacity: 1 }, t); });
  function ripple(parent, x, y, t, color = '#fff', z = 50) {
    const r = document.createElement('div'); r.className = 'rip'; r.style.cssText = `left:${x}px;top:${y}px;--rc:${color};z-index:${z}`; r.innerHTML = '<i></i><i></i>'; parent.append(r);
    const [a, b] = r.children;
    tl.fromTo(a, { scale: .2, opacity: .95 }, { scale: 1.7, opacity: 0, duration: .5, ease: 'power2.out', immediateRender: false }, t);
    tl.fromTo(b, { scale: .2, opacity: .55 }, { scale: 1.1, opacity: 0, duration: .35, ease: 'power2.out', immediateRender: false }, t);
  }
  const HAND = (skin = '#F3C9A5', sl = '#2F3A4F') => `<svg viewBox="0 0 230 420" width="230" height="420">
    <path d="M44 250c-4 60 18 100 40 122h104c14-40 22-84 14-150-4-28-44-32-52-12-6-24-42-26-50-4z" fill="${skin}"/>
    <path d="M52 262c-30-32-52-44-44-62 8-16 36-2 62 26z" fill="${skin}"/>
    <rect x="66" y="8" width="60" height="250" rx="30" fill="${skin}"/><rect x="77" y="17" width="38" height="40" rx="18" fill="#FBE6D6"/>
    <path d="M126 212c4 16 4 30 0 46M160 216c4 14 4 28 0 40" stroke="rgba(120,60,30,.28)" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M70 366h132l10 54H60z" fill="${sl}"/><rect x="66" y="356" width="140" height="22" rx="10" fill="#fff"/></svg>`;
  // 手指在 (x,y) 點下，t 為接觸瞬間
  function tap(parent, x, y, t, { color = '#fff', rot = -18, skin, sleeve, scale = 1, from = [260, 360], hold = .16, z = 60, inn = .34, sound = 'tap' } = {}) {
    const h = document.createElement('div'); h.className = 'hand'; h.innerHTML = HAND(skin, sleeve);
    h.style.cssText = `left:${x - 96}px;top:${y - 14}px;transform-origin:96px 14px;z-index:${z}`; parent.append(h);
    tl.fromTo(h, { x: from[0], y: from[1], rotation: rot, scale: scale * 1.12, opacity: 0 }, { x: 0, y: 0, scale: scale * 1.12, opacity: 1, duration: inn, ease: 'power3.out', immediateRender: true }, t - inn - .06);
    tl.to(h, { scale: scale * .96, duration: .07, ease: 'power2.in' }, t - .06);
    tl.to(h, { scale: scale * 1.12, duration: .12 }, t + .05);
    tl.to(h, { x: from[0], y: from[1], opacity: 0, duration: .3, ease: 'power2.in' }, t + hold + .02);
    ripple(parent, x, y, t, color, z - 1); if (sound) S(t, sound);
  }
  const phone = (id, imgs, { h = 824, cls = '' } = {}) => `<div class="ph ${cls}" id="${id}" style="--phh:${h}px"><div class="scr">${imgs.map(([k, f]) => `<img data-k="${k}" src="gen/cap/${f}.png">`).join('')}</div><div class="glare"></div></div>`;
  const rng = s => () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, ease = k => 1 - Math.pow(1 - clamp(k), 3);
  // 彩紙：用公式計算位置，任何時間點都能直接算出來
  function confetti(cv, t0, { x = 960, y = 500, n = 120, seed = 3, cols = ['#e4b75e', '#ef9d8f', '#fff', '#7fb89a'], spread = 1, pow = 1, g = 1500, life = 2.6 } = {}) {
    const r = rng(seed), P = Array.from({ length: n }, () => { const a = -Math.PI / 2 + (r() - .5) * 2.6 * spread, v = (500 + r() * 1100) * pow; return { vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: 8 + r() * 14, h: 12 + r() * 16, c: cols[Math.floor(r() * cols.length)], s: r() * 12 - 6, p: r() * 6.28, k: r() }; });
    const c = cv.getContext('2d');
    draw(t0 - .05, t0 + life, t => {
      c.clearRect(0, 0, 1920, 1080); const u = t - t0; if (u < 0 || u > life - .06) return;
      P.forEach(p => { const dr = 1 - Math.exp(-u * 2.2), px = x + p.vx * dr / 2.2 * 1.6 + Math.sin(u * 4 + p.p) * 14, py = y + p.vy * dr / 2.2 * 1.6 + g * u * u * .3 * (.6 + p.k * .6);
        c.save(); c.translate(px, py); c.rotate(p.p + p.s * u); c.scale(1, Math.cos(u * 9 + p.p)); c.globalAlpha = clamp((life - u) * 1.6); c.fillStyle = p.c; c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); c.restore(); });
    });
  }
  const ready = async () => {
    await document.fonts.ready;
    await Promise.all($$('img').map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
    await Promise.all($$('img').map(i => i.decode().catch(() => console.log('BADIMG', i.src))));
  };
  return { $, $$, tl, shot, draw, S, sfx, seek, kin, pop, seq, ripple, tap, phone, rng, clamp, lerp, ease, confetti, ready, split, HAND };
})();
