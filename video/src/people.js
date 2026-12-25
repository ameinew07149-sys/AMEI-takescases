/* 影片用的插畫「賓客照片」：取代 demo 裡的剪影範例照。純 canvas 向量，沒有使用任何真人照片。 */
(function (root) {
  const SK = ['#F3C9A5', '#EDBB93', '#F7D6B8', '#E2A97E'];
  function rr(x, a, b, w, h, r) { x.beginPath(); x.roundRect(a, b, w, h, r); }
  function flower(x, cx, cy, r, col, mid) { x.fillStyle = col; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; x.beginPath(); x.arc(cx + Math.cos(a) * r * .62, cy + Math.sin(a) * r * .62, r * .5, 0, 7); x.fill(); } x.fillStyle = mid || '#F6D98C'; x.beginPath(); x.arc(cx, cy, r * .34, 0, 7); x.fill(); }
  function leaf(x, cx, cy, l, a, col) { x.save(); x.translate(cx, cy); x.rotate(a); x.fillStyle = col; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * .5, -l * .28, l, 0); x.quadraticCurveTo(l * .5, l * .28, 0, 0); x.fill(); x.restore(); }

  // 半身人物。p:{skin,hair,hc,top,tc,acc,mouth,glasses,arm}
  function person(x, cx, cy, s, p) {
    x.save(); x.translate(cx, cy); x.scale(s, s); x.lineCap = x.lineJoin = 'round';
    const sk = p.skin || SK[0], hc = p.hc || '#2E211C';
    // 後髮
    x.fillStyle = hc;
    if (p.hair === 'long') { rr(x, -92, -96, 184, 268, 84); x.fill(); }
    if (p.hair === 'bob') { rr(x, -90, -98, 180, 178, 78); x.fill(); }
    if (p.hair === 'bun') { x.beginPath(); x.arc(0, -124, 40, 0, 7); x.fill(); rr(x, -80, -96, 160, 120, 70); x.fill(); }
    // 頭紗
    if (p.acc === 'veil') { x.fillStyle = 'rgba(255,255,255,.72)'; x.beginPath(); x.moveTo(-34, -110); x.bezierCurveTo(-170, -60, -170, 240, -210, 420); x.lineTo(210, 420); x.bezierCurveTo(170, 240, 170, -60, 34, -110); x.fill(); }
    // 脖子
    x.fillStyle = sk; rr(x, -24, 52, 48, 70, 20); x.fill(); x.fillStyle = 'rgba(120,60,30,.16)'; x.beginPath(); x.ellipse(0, 82, 25, 13, 0, 0, 7); x.fill();
    // 身體
    x.fillStyle = p.tc || '#33415C';
    x.beginPath(); x.moveTo(-60, 104); x.bezierCurveTo(-128, 116, -152, 168, -164, 640); x.lineTo(164, 640); x.bezierCurveTo(152, 168, 128, 116, 60, 104); x.quadraticCurveTo(0, 150, -60, 104); x.fill();
    if (p.top === 'suit') {
      x.fillStyle = '#FFFDF8'; x.beginPath(); x.moveTo(-42, 106); x.lineTo(0, 250); x.lineTo(42, 106); x.quadraticCurveTo(0, 134, -42, 106); x.fill();
      x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 5; x.beginPath(); x.moveTo(-46, 106); x.lineTo(0, 258); x.lineTo(46, 106); x.stroke();
      x.fillStyle = p.tie || '#A23B3B';
      if (p.bow) { x.beginPath(); x.moveTo(0, 134); x.lineTo(-34, 116); x.lineTo(-34, 154); x.closePath(); x.fill(); x.beginPath(); x.moveTo(0, 134); x.lineTo(34, 116); x.lineTo(34, 154); x.closePath(); x.fill(); x.beginPath(); x.arc(0, 135, 9, 0, 7); x.fill(); }
      else { x.beginPath(); x.moveTo(-11, 124); x.lineTo(11, 124); x.lineTo(15, 206); x.lineTo(0, 226); x.lineTo(-15, 206); x.closePath(); x.fill(); }
    }
    if (p.top === 'dress') { x.fillStyle = sk; x.beginPath(); x.moveTo(-60, 104); x.quadraticCurveTo(0, 214, 60, 104); x.quadraticCurveTo(0, 120, -60, 104); x.fill(); x.fillStyle = '#F2D58A'; for (let i = -3; i <= 3; i++) { x.beginPath(); x.arc(i * 15, 137 - Math.abs(i) * 7 + 8, 5, 0, 7); x.fill(); } }
    if (p.top === 'shirt') { x.fillStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.moveTo(-48, 104); x.lineTo(-10, 156); x.lineTo(0, 124); x.lineTo(10, 156); x.lineTo(48, 104); x.quadraticCurveTo(0, 136, -48, 104); x.fill(); }
    if (p.acc === 'lanyard') { x.strokeStyle = '#E4B75E'; x.lineWidth = 8; x.beginPath(); x.moveTo(-50, 108); x.lineTo(0, 250); x.lineTo(50, 108); x.stroke(); x.fillStyle = '#fff'; rr(x, -32, 244, 64, 84, 8); x.fill(); x.fillStyle = '#5E86C6'; rr(x, -32, 244, 64, 22, 8); x.fill(); }
    // 耳＋臉
    x.fillStyle = sk; x.beginPath(); x.arc(-74, 0, 15, 0, 7); x.arc(74, 0, 15, 0, 7); x.fill();
    x.beginPath(); x.ellipse(0, 0, 74, 80, 0, 0, 7); x.fill();
    // 腮紅、眼、嘴
    x.fillStyle = 'rgba(231,110,90,.32)'; x.beginPath(); x.ellipse(-44, 24, 15, 9, 0, 0, 7); x.ellipse(44, 24, 15, 9, 0, 0, 7); x.fill();
    x.strokeStyle = '#33231C'; x.lineWidth = 6;
    if (p.eyes === 'open') { x.fillStyle = '#33231C'; x.beginPath(); x.arc(-28, 0, 7.5, 0, 7); x.arc(28, 0, 7.5, 0, 7); x.fill(); }
    else { x.beginPath(); x.arc(-28, 6, 13, Math.PI * 1.12, Math.PI * 1.88); x.stroke(); x.beginPath(); x.arc(28, 6, 13, Math.PI * 1.12, Math.PI * 1.88); x.stroke(); }
    if (p.mouth === 'big') { x.fillStyle = '#A63A32'; x.beginPath(); x.moveTo(-25, 30); x.quadraticCurveTo(0, 26, 25, 30); x.quadraticCurveTo(20, 62, 0, 62); x.quadraticCurveTo(-20, 62, -25, 30); x.fill(); x.fillStyle = '#fff'; rr(x, -18, 30, 36, 9, 4); x.fill(); }
    else { x.beginPath(); x.arc(0, 24, 18, .25, Math.PI - .25); x.stroke(); }
    // 前髮
    x.fillStyle = hc;
    if (p.hair === 'short') { x.beginPath(); x.moveTo(-80, 4); x.bezierCurveTo(-98, -78, -46, -112, 6, -106); x.bezierCurveTo(66, -106, 96, -62, 80, 4); x.bezierCurveTo(74, -30, 60, -46, 42, -52); x.bezierCurveTo(10, -34, -42, -40, -58, -48); x.bezierCurveTo(-72, -34, -76, -18, -80, 4); x.fill(); }
    if (p.hair === 'curl') { for (const [a, b, r] of [[-62, -46, 32], [-34, -78, 34], [4, -88, 36], [42, -74, 34], [66, -42, 30]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); } }
    if (p.hair === 'long' || p.hair === 'bob' || p.hair === 'bun') { x.beginPath(); x.moveTo(-78, 10); x.bezierCurveTo(-92, -70, -50, -102, 0, -102); x.bezierCurveTo(50, -102, 92, -70, 78, 10); x.bezierCurveTo(70, -28, 48, -50, 10, -62); x.bezierCurveTo(-20, -44, -66, -38, -78, 10); x.fill(); }
    if (p.glasses) { x.strokeStyle = '#4A3A30'; x.lineWidth = 5; rr(x, -50, -16, 42, 32, 14); x.stroke(); rr(x, 8, -16, 42, 32, 14); x.stroke(); x.beginPath(); x.moveTo(-8, -2); x.lineTo(8, -2); x.stroke(); }
    if (p.acc === 'veil') { flower(x, -34, -92, 19, '#FFF6EE'); flower(x, 0, -104, 22, '#F6C8BE'); flower(x, 35, -92, 19, '#FFF6EE'); }
    if (p.acc === 'flower') flower(x, 56, -66, 22, '#EF9D8F');
    if (p.acc === 'party') { x.fillStyle = '#E8574A'; x.beginPath(); x.moveTo(-34, -92); x.lineTo(4, -190); x.lineTo(38, -90); x.closePath(); x.fill(); x.fillStyle = '#F6D98C'; for (const [a, b] of [[-8, -112], [10, -130], [4, -158], [20, -104]]) { x.beginPath(); x.arc(a, b, 6, 0, 7); x.fill(); } x.beginPath(); x.arc(4, -190, 12, 0, 7); x.fill(); }
    // 手勢
    const side = p.side || 1;
    if (p.arm === 'glass') { x.save(); x.translate(side * 138, 70); x.rotate(side * .12); x.strokeStyle = p.tc; x.lineWidth = 48; x.beginPath(); x.moveTo(side * -8, 150); x.lineTo(0, 46); x.stroke(); x.fillStyle = sk; x.beginPath(); x.arc(0, 22, 27, 0, 7); x.fill();
      x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineWidth = 6; x.beginPath(); x.moveTo(0, 20); x.lineTo(0, -20); x.stroke(); x.fillStyle = 'rgba(255,255,255,.45)'; x.beginPath(); x.moveTo(-26, -92); x.quadraticCurveTo(-26, -20, 0, -18); x.quadraticCurveTo(26, -20, 26, -92); x.closePath(); x.fill(); x.fillStyle = '#F0B84E'; x.beginPath(); x.moveTo(-25, -66); x.quadraticCurveTo(-23, -22, 0, -20); x.quadraticCurveTo(23, -22, 25, -66); x.closePath(); x.fill(); x.restore(); }
    if (p.arm === 'yeah') { x.save(); x.translate(side * 122, 66); x.strokeStyle = p.tc; x.lineWidth = 46; x.beginPath(); x.moveTo(side * 4, 150); x.lineTo(0, 50); x.stroke(); x.strokeStyle = sk; x.lineWidth = 17; x.beginPath(); x.moveTo(-7, 10); x.lineTo(-20, -44); x.moveTo(8, 10); x.lineTo(20, -44); x.stroke(); x.fillStyle = sk; rr(x, -25, -4, 50, 48, 20); x.fill(); x.restore(); }
    x.restore();
  }
  const bokeh = (x, W, H, seed, cols) => { let s = seed; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280; for (let i = 0; i < 26; i++) { x.fillStyle = cols[i % cols.length]; x.globalAlpha = .1 + r() * .28; x.beginPath(); x.arc(r() * W, r() * H * .62, 16 + r() * 54, 0, 7); x.fill(); } x.globalAlpha = 1; };
  const grad = (x, W, H, a, b) => { const g = x.createLinearGradient(0, 0, W * .3, H); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, W, H); };
  function arch(x, W, H) { x.strokeStyle = '#C9A46A'; x.lineWidth = 12; x.beginPath(); x.moveTo(W * .12, H); x.lineTo(W * .12, H * .42); x.arc(W * .5, H * .42, W * .38, Math.PI, 0); x.lineTo(W * .88, H); x.stroke();
    const c = ['#F7D9D0', '#EF9D8F', '#FFF6EE', '#F3B9A9']; for (let i = 0; i < 17; i++) { const a = Math.PI + i / 16 * Math.PI, px = W * .5 + Math.cos(a) * W * .38, py = H * .42 + Math.sin(a) * W * .38; leaf(x, px, py, 74, a + 1.2, '#7C9A72'); leaf(x, px, py, 66, a - 1.9, '#94AE86'); } for (let i = 0; i < 15; i++) { const a = Math.PI + (i + .3) / 14.6 * Math.PI; flower(x, W * .5 + Math.cos(a) * W * .38, H * .42 + Math.sin(a) * W * .38, 26 + (i * 7 % 5) * 5, c[i % 4]); } }
  const K = {
    couple(x, W, H) { grad(x, W, H, '#F5E9DC', '#C9B79F'); bokeh(x, W, H, 11, ['#fff', '#F6DCA0']); arch(x, W, H);
      person(x, W * .34, H * .56, 1.45, { skin: SK[0], hair: 'short', hc: '#2B1F1A', top: 'suit', tc: '#2F3A4F', bow: 1, tie: '#1F2735', mouth: 'smile' });
      person(x, W * .67, H * .59, 1.4, { skin: SK[2], hair: 'bun', hc: '#4A3024', top: 'dress', tc: '#FFFDF9', acc: 'veil', mouth: 'big' }); },
    cheers(x, W, H) { grad(x, W, H, '#4B2A2E', '#1F1418'); bokeh(x, W, H, 5, ['#F6DCA0', '#E4B75E', '#EF9D8F']);
      person(x, W * .33, H * .58, 1.15, { skin: SK[1], hair: 'curl', hc: '#3A271F', top: 'shirt', tc: '#5E7F6A', mouth: 'big', arm: 'glass', side: -1 });
      person(x, W * .7, H * .58, 1.15, { skin: SK[2], hair: 'long', hc: '#5B3A2A', top: 'dress', tc: '#C8574E', mouth: 'big', arm: 'glass', side: 1 });
      person(x, W * .515, H * .75, 1.22, { skin: SK[0], hair: 'short', hc: '#231A17', top: 'suit', tc: '#34507A', tie: '#E4B75E', mouth: 'big', glasses: 1 }); },
    selfie(x, W, H) { grad(x, W, H, '#CFE0DA', '#7E9F98'); bokeh(x, W, H, 23, ['#fff', '#FBEBC8']);
      person(x, W * .3, H * .6, 1.55, { skin: SK[2], hair: 'bob', hc: '#6A3F2C', top: 'dress', tc: '#E9A79B', acc: 'flower', mouth: 'big', arm: 'yeah', side: -1 });
      person(x, W * .72, H * .57, 1.45, { skin: SK[1], hair: 'short', hc: '#2A201B', top: 'shirt', tc: '#6E8BB5', mouth: 'smile', glasses: 1, eyes: 'open' }); },
    family(x, W, H) { grad(x, W, H, '#F3D9B4', '#C98F5D'); bokeh(x, W, H, 41, ['#fff', '#FFE9B8']);
      person(x, W * .3, H * .53, 1.32, { skin: SK[1], hair: 'bun', hc: '#B9B3AC', top: 'dress', tc: '#7B4F6E', mouth: 'smile', glasses: 1 });
      person(x, W * .74, H * .54, 1.32, { skin: SK[0], hair: 'short', hc: '#9A938B', top: 'shirt', tc: '#56694F', mouth: 'smile' });
      person(x, W * .53, H * .82, 1.12, { skin: SK[2], hair: 'bob', hc: '#3B2820', top: 'shirt', tc: '#EDB64F', mouth: 'big', arm: 'yeah', side: 1 }); },
    team(x, W, H) { grad(x, W, H, '#7A1F1C', '#2F0C0C'); bokeh(x, W, H, 17, ['#F2D69B', '#E4B75E', '#E8574A']);
      person(x, W * .25, H * .62, 1.2, { skin: SK[0], hair: 'short', hc: '#251B17', top: 'shirt', tc: '#4E76B4', acc: 'lanyard', mouth: 'big' });
      person(x, W * .77, H * .62, 1.2, { skin: SK[3], hair: 'curl', hc: '#2D211C', top: 'shirt', tc: '#3E8A73', acc: 'lanyard', mouth: 'smile' });
      person(x, W * .51, H * .72, 1.36, { skin: SK[2], hair: 'long', hc: '#4B2E22', top: 'dress', tc: '#D9483B', acc: 'party', mouth: 'big', arm: 'yeah', side: 1 }); },
    crew(x, W, H) { grad(x, W, H, '#3C5A78', '#162536'); bokeh(x, W, H, 29, ['#F4C21B', '#FFE9A8', '#fff']);
      person(x, W * .32, H * .6, 1.42, { skin: SK[3], hair: 'short', hc: '#1F1815', top: 'shirt', tc: '#F08A2E', mouth: 'big', arm: 'yeah', side: -1 });
      person(x, W * .71, H * .61, 1.38, { skin: SK[0], hair: 'bob', hc: '#33241E', top: 'shirt', tc: '#F4C21B', mouth: 'big', eyes: 'open' }); },
    geek(x, W, H) { grad(x, W, H, '#1B2A52', '#0B1226'); bokeh(x, W, H, 37, ['#5AD1FF', '#FF4F7B', '#6EF0AA']);
      person(x, W * .31, H * .6, 1.42, { skin: SK[0], hair: 'curl', hc: '#2A1F3A', top: 'shirt', tc: '#2F6BFF', acc: 'lanyard', mouth: 'big', glasses: 1 });
      person(x, W * .71, H * .6, 1.38, { skin: SK[2], hair: 'long', hc: '#23192B', top: 'shirt', tc: '#7E57C2', acc: 'lanyard', mouth: 'smile', arm: 'yeah', side: 1 }); },
    market(x, W, H) { grad(x, W, H, '#8FB3BC', '#EFA866'); x.fillStyle = '#F6D38A'; x.beginPath(); x.arc(W * .72, H * .5, 120, 0, 7); x.fill(); x.fillStyle = '#4B7F8B'; x.fillRect(0, H * .5, W, H * .5); x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 5; for (let r = 0; r < 6; r++) { x.beginPath(); for (let p = 0; p <= W; p += 20) { const y = H * (.54 + r * .06) + Math.sin(p / 60 + r) * 7; p ? x.lineTo(p, y) : x.moveTo(p, y); } x.stroke(); }
      person(x, W * .32, H * .62, 1.42, { skin: SK[2], hair: 'long', hc: '#4B3024', top: 'shirt', tc: '#E4A04A', acc: 'flower', mouth: 'big', arm: 'yeah', side: -1 });
      person(x, W * .7, H * .68, 1.18, { skin: SK[0], hair: 'short', hc: '#2A201B', top: 'shirt', tc: '#F8F8F2', mouth: 'big' }); }
  };
  root.PHOTO = { person, kinds: Object.keys(K), make(kind, w = 960, h = 1200) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.scale(w / 960, h / 1200); K[kind](x, 960, 1200); return c; } };
})(window);
