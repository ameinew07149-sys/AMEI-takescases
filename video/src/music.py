"""原創配樂＋音效合成（120 BPM，30 秒）。用法：python3 music.py <a|b> <sfx.json> <out.wav>"""
import json, sys
import numpy as np
from scipy.signal import lfilter, butter, sosfilt, fftconvolve
from scipy.io import wavfile

film, sfxf, out = sys.argv[1:4]
SR = 48000; DUR = 30.0; N = int(SR * (DUR + 1.0)); rng = np.random.default_rng(7)
def bus(): return np.zeros((N, 2))
drum, bass, pad, keys, lead, fx = (bus() for _ in range(6))
f = lambda m: 440.0 * 2 ** ((m - 69) / 12)
T = lambda d: np.arange(int(SR * d)) / SR
def put(b, t, x, g=1.0, pan=0.0):
    i = int(round(t * SR))
    if i >= N or i < 0: return
    x = x[: N - i]; a = (pan + 1) * np.pi / 4
    b[i:i + len(x), 0] += x * g * np.cos(a) * 1.414; b[i:i + len(x), 1] += x * g * np.sin(a) * 1.414
def filt(x, kind, fc, o=2): return sosfilt(butter(o, np.array(fc) / (SR / 2), kind, output='sos'), x)
def fade(x, a=.004, r=.02):
    n = min(len(x), int(a * SR)); m = min(len(x), int(r * SR)); x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
noise = lambda d: rng.uniform(-1, 1, int(SR * d))

# ---------- 樂器 ----------
def ks(m, d=1.2, bright=.5, g=.996):  # 撥弦（烏克麗麗／吉他感）
    p = SR / f(m); n = int(p - .5); fr = p - .5 - n; x = np.zeros(int(SR * d)); b = filt(rng.uniform(-1, 1, n + 2), 'low', 2200 + 6000 * bright, 1); x[: len(b)] = b
    a = np.zeros(n + 3); a[0] = 1; a[n] -= g * .5 * (1 - fr); a[n + 1] -= g * .5; a[n + 2] -= g * .5 * fr
    return fade(lfilter([1.0], a, x), .001, .08) * .55
def piano(m, d=1.6, v=1.0):
    t = T(d); y = sum((v ** (k * .3)) / (k ** 1.35) * np.sin(2 * np.pi * f(m) * k * (1 + .00035 * k * k) * t + k) * np.exp(-t * (1.6 + .75 * k)) for k in range(1, 9))
    return fade(y + filt(noise(d), 'high', 3000) * np.exp(-t * 180) * .12, .002, .1) * .42
def bell(m, d=1.6): t = T(d); return fade(np.sin(2 * np.pi * f(m) * t + 1.6 * np.exp(-t * 5) * np.sin(2 * np.pi * f(m) * 3.5 * t)) * np.exp(-t * 3.2), .001, .1) * .4
def marimba(m, d=.7): t = T(d); w = 2 * np.pi * f(m); return fade((np.sin(w * t) * np.exp(-t * 7) + .35 * np.sin(w * 3.93 * t) * np.exp(-t * 22) + .12 * np.sin(w * 9.2 * t) * np.exp(-t * 45)), .001, .05) * .6
def padn(m, d, fc=1800):
    t = T(d); y = sum(((t * f(m) * q + o) % 1) * 2 - 1 for q, o in ((.996, .1), (1.0, .4), (1.004, .7))); y = filt(y, 'low', fc)
    e = np.minimum(1, t / .25) * np.minimum(1, np.maximum(0, (d - t)) / .35); return y * e * .1
def bassn(m, d): t = T(d); p = f(m) * t; y = np.sin(2 * np.pi * p) + .35 * np.sin(4 * np.pi * p) + .12 * ((p % 1) * 2 - 1); return fade(np.tanh(y * 1.2) * np.exp(-t * 2.2), .004, .04) * .5
def kick(v=1): t = T(.34); return np.sin(2 * np.pi * (46 * t + 26 * (1 - np.exp(-t * 34)) / 8.5 * 1.0)) * np.exp(-t * 10) * v + filt(noise(.34), 'high', 2500) * np.exp(-t * 260) * .22 * v
def clap(v=1): t = T(.24); e = sum(np.exp(-np.maximum(0, t - o) * 90) * (t >= o) for o in (0, .011, .022)) * .4 + np.exp(-np.maximum(0, t - .03) * 24) * (t >= .03) * .8; return filt(noise(.24), 'band', [900, 5200]) * e * v * .85
def hat(v=1, d=.06): t = T(d); return filt(noise(d), 'high', 7500) * np.exp(-t * (240 * .06 / d)) * v * .5
def shaker(v=1): t = T(.09); return filt(noise(.09), 'band', [4500, 11000]) * np.sin(np.pi * np.minimum(1, t / .09)) ** 2 * v * .5
def tom(m, v=1): t = T(.4); return np.sin(2 * np.pi * (f(m) * t + 10 * (1 - np.exp(-t * 20)) / 20 * 6)) * np.exp(-t * 9) * v * .7

# ---------- 音效 ----------
def sweep(d, f0, f1, q=1.6, up=True):
    n = int(SR * d); x = noise(d); B = 24; y = np.zeros(n); L = n // B + 1
    for i in range(B):
        k = i / (B - 1); fc = f0 * (f1 / f0) ** k; y += filt(x, 'band', [fc / q ** .5, min(fc * q ** .5, 20000)]) * np.maximum(0, 1 - abs(np.arange(n) / L - i))
    t = np.linspace(0, 1, n); return y * (t ** 2 if up else np.sin(np.pi * np.minimum(1, t * 1.02)) ** 1.4)
def tone(fr, d, dec=20, k2=0): t = T(d); return fade((np.sin(2 * np.pi * fr * t) + k2 * np.sin(2 * np.pi * fr * 2 * t)) * np.exp(-t * dec), .001, .01)
def seqn(ns, step, ins, d=.9): y = np.zeros(int(SR * (step * len(ns) + d))); [y.__setitem__(slice(int(i * step * SR), int(i * step * SR) + len(q)), y[int(i * step * SR): int(i * step * SR) + len(q)] + q) for i, q in enumerate(ins(m, d) for m in ns)]; return y
def impact(): t = T(1.3); return np.sin(2 * np.pi * (38 * t + 9 * (1 - np.exp(-t * 14)))) * np.exp(-t * 4) * .9 + filt(noise(1.3), 'low', 1400) * np.exp(-t * 9) * .5
def crowd():
    d = 1.9; t = T(d); y = filt(noise(d), 'band', [500, 2600]) * .5
    for _ in range(150): i = int(rng.uniform(0, d - .1) * SR); c = clap(rng.uniform(.15, .5)); y[i:i + len(c)] += c[: len(y) - i]
    return y * np.minimum(1, t / .12) * np.minimum(1, (d - t) / 1.1) ** 1.5 * .34
def shutter(): y = np.zeros(int(SR * .2)); [y.__setitem__(slice(int(o * SR), int(o * SR) + int(.03 * SR)), filt(noise(.03), 'band', [1800, 9000]) * np.exp(-T(.03) * 160) * g) for o, g in ((0, 1), (.075, .8))]; return y
SC = {'a': (74, 78, 81, 86), 'b': (72, 76, 79, 84)}[film]
FX = {
 'hit': lambda: impact()[: int(SR * .7)] * .6, 'boom': impact, 'impact': impact, 'final': lambda: np.zeros(10),
 'ding': lambda: bell(SC[3], 1.4), 'rise': lambda: sweep(1.2, 400, 7000), 'spark': lambda: bell(int(rng.choice([86, 90, 93, 98])), .5) * .5,
 'whoosh': lambda: sweep(.42, 500, 5200, up=False) * 1.1, 'beep': lambda: np.concatenate([tone(1760, .07, 5), np.zeros(int(.03 * SR)), tone(2350, .16, 12)]) * .5,
 'pop': lambda: fade(np.sin(2 * np.pi * (420 * T(.1) + 2600 * T(.1) ** 2)) * np.exp(-T(.1) * 32), .001, .01) * .6, 'tick': lambda: tone(2600, .03, 160) * .5, 'clock': lambda: tone(1500, .03, 150, .5) * .6, 'key': lambda: (filt(noise(.04), 'band', [1500, 6000]) * np.exp(-T(.04) * 130)) * .9,
 'shutter': shutter, 'stamp': lambda: tone(150, .16, 26) * .9 + np.pad(filt(noise(.05), 'low', 3500) * np.exp(-T(.05) * 90), (0, int(SR * .16) - int(SR * .05))) * .8, 'thud': lambda: tone(105, .22, 18) + np.pad(filt(noise(.06), 'low', 2500) * np.exp(-T(.06) * 70), (0, int(SR * .22) - int(SR * .06))),
 'send': lambda: fade(np.sin(2 * np.pi * (500 * T(.28) + 2400 * T(.28) ** 2)) * np.sin(np.pi * T(.28) / .28), .002, .02) * .45, 'crowd': crowd,
 'press': lambda: tone(190, .16, 22) + np.pad(tone(SC[0] * 12, .08, 40) * .4, (0, int(SR * .16) - int(SR * .08))),
 'tap': lambda: tone(880, .07, 55, .3) * .7, 'tap0': lambda: marimba(SC[0], .4), 'tap1': lambda: marimba(SC[1], .4), 'tap2': lambda: marimba(SC[2], .4),
 'reveal': lambda: seqn((SC[0], SC[1], SC[2], SC[3]), .055, bell, 1.2), 'swell': lambda: sweep(.6, 700, 6000, up=False) * .8 , 'flip': lambda: sweep(.26, 900, 7000, up=False) * 1.0,
 'paper': lambda: filt(noise(.2), 'band', [2200, 8000]) * np.sin(np.pi * T(.2) / .2) * (.6 + .4 * np.sin(2 * np.pi * 34 * T(.2))) * .55,
 'collect1': lambda: seqn((72, 76, 79), .06, bell, 1.0), 'collect2': lambda: seqn((74, 79, 83), .06, bell, 1.0), 'collect3': lambda: seqn((76, 79, 84, 88), .06, bell, 1.3),
}
MIX = {'tick': .16, 'clock': .16, 'spark': .22, 'whoosh': .5, 'flip': .42, 'crowd': .75, 'impact': .75, 'boom': .7, 'hit': .5, 'rise': .4, 'paper': .5, 'key': .45, 'shutter': .6, 'stamp': .55, 'thud': .7, 'send': .4, 'pop': .3, 'tap': .3, 'swell': .35, 'ding': .55, 'beep': .4, 'reveal': .5, 'press': .6}
LEAD = {'rise': 0.0, 'whoosh': .1, 'flip': .1}
for t, n, v in json.load(open(sfxf)):
    if t < DUR: put(fx, max(0, t - LEAD.get(n, 0)), FX[n](), v * MIX.get(n, .45), rng.uniform(-.25, .25) if n in ('spark', 'tick', 'pop', 'tap0', 'tap1', 'tap2') else 0)

# ---------- 編曲 ----------
B = .5; kicks = []
def K(t, v=1): put(drum, t, kick(), v * .85); kicks.append(t)
if film == 'a':
    G, A, D, Bm = (43, (55, 59, 62, 66)), (45, (57, 61, 64, 69)), (38, (54, 57, 62, 66)), (47, (54, 59, 62, 66))
    bars = [G, A, D, A, Bm, G, D, A, Bm, G, D, A, Bm, A, D]
    for i, (r, ch) in enumerate(bars):
        t0 = i * 2.0; last = i == 14
        for m in ch: put(pad, t0, padn(m, 2.3 if not last else 2.9, [900, 1500, 2100, 2100, 2100, 2300, 1700, 1700, 2300, 3200, 2500, 2500, 2500, 2700, 2300][i]), 1.0 if i not in (8, 9) else 1.45, rng.uniform(-.7, .7))
        if last:
            for m in (r, r + 12) + ch + (74, 78, 81): put(keys, 28, piano(m, 2.8), .7, (m - 62) / 40)
            put(lead, 28.02, bell(86, 2.4), .6); put(bass, 28, bassn(r, 1.9), 1); K(28, 1.1); put(drum, 28, hat(.9, 1.4), .6); continue
        if i == 0:
            for q, m in ((0, 66), (.5, 62), (1, 59), (1.5, 62)): put(keys, t0 + q, piano(m), .55)
            K(0, .7); continue
        light = i in (8, 9) and True
        # 鋼琴分解和弦
        pat = [0, 2, 1, 3, 2, 3, 1, 2]
        for k in range(8):
            t = t0 + k * .25
            if 17 <= t < 20: continue
            put(keys, t, piano(ch[pat[k]] + 12, 1.0), .34 if i > 1 else .26, -.35 + .1 * k)
        if i >= 2 and not (17 <= t0 < 20):
            for q in (0, .75, 1.5): put(bass, t0 + q, bassn(r if r >= 40 else r, .45), .95)
        for b in range(4):
            t = t0 + b * B
            if 17 <= t < 20:  # 燈海：半速、寬廣
                if t in (17.0, 18.0, 19.0): K(t, 1.0)
                if t in (17.5, 18.5, 19.5): put(drum, t, clap(), .6)
                if t in (17.0, 18.0, 19.0): put(bass, t, bassn(r, .95), 1.0)
                continue
            if i == 1:
                if b in (0, 2): K(t, .8)
                continue
            if 12 <= t < 12.75: continue
            K(t, .95)
            if b % 2 == 1: put(drum, t, clap(), .55)
            put(drum, t + .25, hat(), .42, .2); put(drum, t + .125, hat(.5), .22, -.2); put(drum, t + .375, hat(.5), .22, -.2)
    mel = {2: [(0, 78), (.5, 81), (.75, 78), (1, 76), (1.5, 74)], 3: [(0, 76), (.5, 73), (1, 76), (1.5, 81)], 4: [(0, 78), (.5, 74), (1, 78), (1.25, 81), (1.5, 83)], 5: [(0, 83), (.5, 81), (1, 78), (1.5, 74)],
           7: [(1, 81), (1.25, 81), (1.5, 83)], 8: [(0, 86), (.5, 83)], 10: [(0, 78), (.5, 81), (.75, 78), (1, 76), (1.5, 74)], 11: [(0, 76), (.5, 73), (1, 76), (1.5, 81)], 12: [(0, 83), (.5, 81), (1, 78), (1.5, 81)], 13: [(0, 85), (.5, 81), (1, 76), (1.5, 81)]}
    for i, ns in mel.items():
        for q, m in ns: put(lead, i * 2 + q, bell(m, 1.1), .42, .15); put(lead, i * 2 + q, piano(m, 1.0), .42, -.1)
    for k, m in enumerate((66, 69, 74, 78, 81, 86)): put(lead, 17 + k * .5, bell(m, 1.8), .45, -.5 + k * .2)
    for k in range(4): put(drum, 19.5 + k * .125, clap(.5 + k * .15), .45)  # 進客製段的過門
    for k, m in enumerate((50, 47, 43)): put(drum, 14.625 + k * .125, tom(m), .5)
else:
    C, G, Am, F = (36, (60, 64, 67, 72)), (43, (59, 62, 67, 71)), (45, (57, 60, 64, 69)), (41, (57, 60, 65, 69))
    bars = [F, G, C, G, Am, F, C, G, Am, F, C, G, F, G, C]
    for i, (r, ch) in enumerate(bars):
        t0 = i * 2.0
        if i == 14:
            for k, m in enumerate(ch + (76, 79, 84)): put(keys, 28 + k * .022, ks(m, 2.6, .5, .998), .8, -.4 + k * .13)
            put(bass, 28, bassn(r + 12, 1.8), .9); K(28, .9); put(lead, 28.05, bell(88, 2.2), .5); put(lead, 28.05, marimba(84, 1.0), .5); put(drum, 28, hat(.8, 1.2), .5); continue
        if i == 0:  # 開場：只有單調的蓋章聲與短撥弦
            for q in (0, 1.0): [put(keys, q + k * .012, ks(m, .5, .2, .985), .5) for k, m in enumerate(ch)]
            continue
        # 烏克麗麗刷奏
        for q, v, up in ((0, 1, 0), (.5, .75, 0), (.75, .6, 1), (1.0, .9, 0), (1.25, .5, 1), (1.5, .8, 0), (1.75, .6, 1)):
            nt = ch[::-1] if up else ch
            for k, m in enumerate(nt): put(keys, t0 + q + k * .011, ks(m + (12 if m < 60 else 0), .8, .55 * v, .993), .42 * v, -.35 + k * .1)
        for q in (0, .75, 1.0, 1.5): put(bass, t0 + q, bassn(r + (12 if r < 40 else 0) + (7 if q == 1.5 else 0), .42), .85)
        for m in ch: put(pad, t0, padn(m, 2.3, 1300 if i not in (8, 9) else 2000), .45, rng.uniform(-.7, .7))
        for b in range(4):
            t = t0 + b * B
            if b % 2 == 0: K(t, .85)
            else: put(drum, t, clap(), .55)
            if i >= 10 and b == 1: K(t + .25, .55)
            for s in range(4): put(drum, t + s * .125, shaker(1 if s % 2 == 0 else .55), .24, .3)
    mel = {1: [(1.0, 74), (1.25, 76), (1.5, 79)], 2: [(0, 84), (.5, 79), (.75, 81), (1, 79), (1.5, 76)], 3: [(0, 74), (.25, 76), (.5, 79), (1, 74)], 4: [(0, 76), (.5, 72), (.75, 74), (1, 76), (1.5, 79)], 5: [(0, 81), (.5, 79), (1, 77), (1.5, 76)],
           6: [(0, 79), (.5, 84), (.75, 79), (1, 76), (1.5, 79)], 7: [(0, 83), (.5, 79), (1, 74), (1.5, 79)], 8: [(0, 76), (.25, 76), (.5, 81), (1, 79), (1.5, 76)], 9: [(0, 77), (.5, 81), (1, 84), (1.5, 81)],
           10: [(0, 84), (.5, 79), (.75, 81), (1, 79), (1.5, 76)], 11: [(0, 74), (.25, 76), (.5, 79), (1, 83), (1.5, 79)], 12: [(0, 81), (.5, 84), (1, 81), (1.5, 77)], 13: [(0, 79), (.5, 83), (1, 86), (1.5, 83)]}
    for i, ns in mel.items():
        for q, m in ns: put(lead, i * 2 + q, marimba(m, .7), .55, .15); put(lead, i * 2 + q, bell(m + 12, .7), .13, -.2)
    for k in range(4): put(drum, 19.5 + k * .125, tom((48, 50, 53, 55)[k]), .45); put(drum, 1.5 + k * .125, clap(.3 + k * .2), .35)

# ---------- 混音 ----------
env = np.ones(N); t = np.arange(N) / SR
for k in kicks:
    i = int(k * SR); n = int(.28 * SR); seg = 1 - .55 * np.exp(-np.arange(n) / SR * 13); env[i:i + n] = np.minimum(env[i:i + n], seg[: max(0, N - i)])
pad *= env[:, None]; bass *= (.35 + .65 * env)[:, None]
ir_t = T(1.7); ir = np.stack([filt(rng.normal(size=len(ir_t)), 'band', [250, 7000]) * np.exp(-ir_t * 4.2) for _ in range(2)], 1); ir /= np.sqrt((ir ** 2).sum(0))
def rev(x): return np.stack([fftconvolve(x[:, c], ir[:, c])[:N] for c in range(2)], 1)
wet = rev(keys * .5 + lead * .8 + pad * .35 + fx * .35 + drum * .08)
def shelf(x, fc, g): return x + (10 ** (g / 20) - 1) * sosfilt(butter(1, fc / (SR / 2), 'high', output='sos'), x, axis=0)
drum_hi = shelf(drum, 2500, 11 if film == 'a' else 8); keys = shelf(keys, 2200, 9 if film == 'a' else 4); lead = shelf(lead, 3000, 6); pad = shelf(pad, 2500, 10)
mixx = drum_hi * .95 + bass * .6 + pad * (.36 if film == 'a' else .3) + keys * (.72 if film == 'a' else 1.75) + lead * (.74 if film == 'a' else 1.15) + fx * 1.05 + shelf(wet, 2500, 5) * (.24 if film == 'a' else .15)
# 開場收斂、逐段打開
lv = np.interp(np.arange(N) / SR, [0, 1.9, 2.05, 3.9, 4.0, 31] if film == 'a' else [0, 1.95, 2.0, 2.05, 4.0, 31], [.78, .78, .86, .95, 1, 1] if film == 'a' else [.7, .7, 1, 1, 1, 1]); mixx *= lv[:, None]
fo = np.ones(N); a = int(29.15 * SR); z = int(30 * SR); fo[a:z] = np.cos(np.linspace(0, np.pi / 2, z - a)) ** 1.2; fo[z:] = 0
mixx = mixx * fo[:, None] / np.percentile(np.abs(mixx), 99.7) * .8
mixx = np.where(np.abs(mixx) > .7, np.sign(mixx) * (.7 + .28 * np.tanh((np.abs(mixx) - .7) / .28)), mixx)[: int(DUR * SR)]
wavfile.write(out, SR, (mixx * .89 * 32767).astype(np.int16)); print(film, 'peak', np.abs(mixx).max().round(3), 'rms', np.sqrt((mixx ** 2).mean()).round(3))
