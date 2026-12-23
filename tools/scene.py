"""AMEI 首頁的像素活動現場。用立體方塊擺場景，再輸出成 2:1 等角像素圖。
用法：python3 tools/scene.py <俐方體11號.ttf> <輸出資料夾>
要加攤位、換人物、改招牌，改 build() 就好；六個阿梅的位置會寫進 spots.json。"""
import sys, json, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont

X, Y, Z = 178, 156, 64
INK = (43, 42, 40)
P = dict(ink=INK, white=(255,255,255), snow=(243,246,247), grass=(196,226,176), grass2=(178,214,158), plaza=(232,236,239), plaza2=(220,226,231),
  path=(246,226,214), soil=(204,170,138), water=(142,205,226), water2=(176,222,236), green=(47,107,90), leaf=(94,170,92), leaf2=(126,194,104), leaf3=(66,138,92),
  red=(222,70,72), pink=(246,176,186), rose=(240,128,148), blue=(56,118,208), sky=(126,184,232), navy=(40,58,104), yellow=(246,190,56), lemon=(252,222,120),
  orange=(240,142,64), purple=(160,122,212), wood=(202,152,104), wood2=(168,120,80), grey=(190,196,202), dark=(74,78,88), steel=(222,226,230),
  skin=(250,212,182), skin2=(232,184,148), skin3=(206,152,116), hair=(56,46,46), brown=(116,78,58), silver=(206,206,208), glass=(188,224,236), brick=(224,132,108), cream=(255,240,214))

class World:
    def __init__(s):
        s.c = np.zeros((X, Y, Z, 3), np.uint8); s.o = np.zeros((X, Y, Z), np.int32); s.n = 1; s.g = np.zeros((X, Y, Z), bool)
    def new(s): s.n += 1; return s.n
    def put(s, x, y, z, c, i=None):
        x, y, z = int(x), int(y), int(z)
        if 0 <= x < X and 0 <= y < Y and 0 <= z < Z: s.c[x, y, z] = P[c] if isinstance(c, str) else c; s.o[x, y, z] = i or s.n
    def box(s, x, y, z, a, b, h, c, i=None):
        x, y, z = map(int, (x, y, z)); x0, y0, z0 = max(x, 0), max(y, 0), max(z, 0); sl = np.s_[x0:max(x+a,0), y0:max(y+b,0), z0:max(z+h,0)]
        s.c[sl] = P[c] if isinstance(c, str) else c; s.o[sl] = i or s.n
    def cut(s, x, y, z, a, b, h): s.o[x:x+a, y:y+b, z:z+h] = 0
    def disc(s, cx, cy, z, r, h, c, i=None):
        for x in range(int(cx-r)-1, int(cx+r)+2):
            for y in range(int(cy-r)-1, int(cy+r)+2):
                if (x-cx)**2 + (y-cy)**2 <= r*r+.3:
                    for k in range(h): s.put(x, y, z+k, c, i)
    def ball(s, cx, cy, cz, rx, ry, rz, cs, i=None):
        for x in range(int(cx-rx), int(cx+rx)+1):
            for y in range(int(cy-ry), int(cy+ry)+1):
                for z in range(int(cz-rz), int(cz+rz)+1):
                    q = ((x-cx)/rx)**2 + ((y-cy)/ry)**2 + ((z-cz)/rz)**2
                    if q <= 1:
                        t = (z-cz)/rz + ((x*7+y*13+z*5) % 5)*.09 - .15
                        s.put(x, y, z, cs[0] if t > .25 else cs[1] if t > -.35 else cs[2], i)

FONT = None
def glyphs(t):
    im = Image.new('1', (12*len(t)+4, 14)); ImageDraw.Draw(im).text((0, 0), t, 1, font=FONT); a = np.array(im); ys, xs = np.nonzero(a)
    return a[ys.min():ys.max()+1, xs.min():xs.max()+1]
def sign(w, t, x, y, z, c, gap=1):          # 寫在朝左下的牆面，z 是字的上緣
    for ch in t:
        a = glyphs(ch)
        for r, q in zip(*np.nonzero(a)): w.put(x+q, y, z-r, c, int(w.o[x+q, y, z-r]) or None)
        x += 11+gap
def pose(w, x, y, k, z=1, sit=False):       # 六個阿梅：動作和手上的東西
    face, arm = dict(write=('y','down'), visit=('y','fwd'), console=('y','fwd'), play=('y','fwd'), web=('y','fwd'), photo=('x','fwd'), bye=('y','one'))[k]
    person(w, x, y, z, face, amei=True, arm=arm, sit=sit)
    if k == 'visit': i = w.new(); w.box(x, y+6, z+5, 5, 1, 4, 'yellow', i); w.box(x+1, y+6, z+6, 3, 1, 2, 'white', i)
    if k == 'photo': i = w.new(); w.box(x+6, y, z+5, 2, 5, 4, 'ink', i); w.box(x+8, y+1, z+5, 2, 3, 3, 'dark', i); w.box(x+6, y+1, z+9, 2, 2, 1, 'dark', i)
    if k == 'play': i = w.new(); w.box(x+4, y+7, z+5, 4, 1, 6, 'ink', i); w.box(x+5, y+8, z+6, 2, 1, 4, 'sky', i)
    if k == 'web': i = w.new(); w.box(x+5, y+4, z+9, 6, 1, 4, 'rose', i); w.box(x+6, y+5, z+11, 4, 1, 1, 'white', i)
    if k == 'console': i = w.new(); w.box(x-2, y+4, z+4, 2, 2, 4, 'ink', i); w.box(x-2, y+4, z+8, 2, 2, 2, 'grey', i)

def person(w, x, y, z=1, face='y', shirt='sky', pants='navy', skin='skin', hair='hair', style='short', sit=False, amei=False, arm='down', vest=None):
    """x,y 是腳下左後角；佔 5x5。face: y 朝左下、x 朝右下、-y、-x"""
    i = w.new()
    def at(a, d, h, c):                  # a 左右 0-4，d 前後（4 是正面）
        if face == 'y': w.put(x+a, y+d, z+h, c, i)
        elif face == '-y': w.put(x+4-a, y+4-d, z+h, c, i)
        elif face == 'x': w.put(x+d, y+4-a, z+h, c, i)
        else: w.put(x+4-d, y+a, z+h, c, i)
    def bx(a, d, h, na, nd, nh, c):
        for p in range(na):
            for q in range(nd):
                for r in range(nh): at(a+p, d+q, h+r, c)
    if amei: shirt, vest, pants, skin, hair, style = 'white', 'green', 'navy', 'skin', 'hair', 'long'
    b = 3
    if sit: bx(0, 1, 2, 5, 4, 1, pants); bx(0, 4, 0, 2, 1, 3, pants); bx(3, 4, 0, 2, 1, 3, pants)
    else: bx(0, 1, 0, 2, 3, 3, pants); bx(3, 1, 0, 2, 3, 3, pants); bx(0, 1, 2, 5, 3, 1, pants); bx(0, 1, 0, 2, 4, 1, 'dark'); bx(3, 1, 0, 2, 4, 1, 'dark')
    bx(0, 1, b, 5, 3, 4, shirt)
    if vest: bx(0, 1, b, 5, 3, 3, vest); at(2, 3, b, shirt); at(2, 3, b+1, shirt); at(2, 3, b+2, shirt)
    for s_ in (-1, 5):
        up = arm == 'up' or (arm == 'one' and s_ == 5)
        if up: bx(s_, 2, b+3, 1, 1, 3, shirt); bx(s_, 2, b+6, 1, 1, 1, skin)
        elif arm == 'fwd': bx(s_, 2, b+2, 1, 2, 1, shirt); bx(s_, 4, b+2, 1, 2, 1, skin)
        else: bx(s_, 2, b+1, 1, 1, 3, shirt); at(s_, 2, b, skin)
    h = b+4
    bx(0, 0, h, 5, 5, 4, skin)
    bx(0, 0, h+3, 5, 5, 2, hair); bx(0, 0, h, 5, 1, 4, hair); bx(0, 1, h+1, 1, 2, 3, hair); bx(4, 1, h+1, 1, 2, 3, hair)
    if style == 'long': bx(0, 0, h-2, 5, 1, 4, hair); bx(0, 1, h, 1, 2, 3, hair); bx(4, 1, h, 1, 2, 3, hair)
    if style == 'bun': bx(1, 0, h+5, 3, 3, 2, hair)
    at(1, 4, h+1, 'ink'); at(3, 4, h+1, 'ink')
    if style == 'bald': bx(0, 0, h+3, 5, 5, 2, skin); bx(0, 0, h+1, 5, 1, 2, hair)
    if amei:
        for a in range(-1, 6):
            for d in range(-1, 6): at(a, d, h+3, 'yellow')
        bx(0, 0, h+4, 5, 5, 2, 'yellow'); bx(0, 0, h+4, 5, 5, 1, 'orange'); bx(0, 0, h+5, 5, 5, 1, 'yellow')
    return i

def tree(w, x, y, r=8, h=9, tone=0):
    i = w.new(); w.box(x-1, y-1, 1, 3, 3, h, 'wood2', i); cs = [('leaf2','leaf','leaf3'), ('leaf','leaf3','green')][tone]
    j = w.new(); w.ball(x, y, h+r*.7, r, r, r*.85, cs, j)
def palm(w, x, y, h=30):
    i = w.new()
    for k in range(h): w.box(x, y, 1+k, 2, 2, 1, 'wood' if k % 4 else 'wood2', i)
    j = w.new()
    for dx, dy in ((1,0),(-1,0),(0,1),(0,-1),(.7,.7),(-.7,.7),(.7,-.7),(-.7,-.7)):
        for t in range(11):
            zz = h+2+int(2.6*math.sin(t/10*3.6)-t*t*.045); px, py = x+dx*t, y+dy*t; w.box(round(px), round(py), zz, 2, 2, 1, 'leaf' if t % 3 else 'leaf2', j)
def stool(w, x, y, c='red', z=1): i = w.new(); w.box(x, y, z, 5, 5, 3, c, i); w.cut(x+1, y, z, 3, 5, 2); w.cut(x, y+1, z, 5, 3, 2)
def banquet(w, cx, cy, seats=(), cloth='rose'):
    i = w.new(); w.disc(cx, cy, 1, 7, 6, cloth, i); w.disc(cx, cy, 7, 8, 1, 'white', i); j = w.new(); w.disc(cx, cy, 8, 3, 1, 'steel', j)
    for n, a in enumerate((20, 92, 164, 236, 308)): w.box(round(cx+5.2*math.cos(math.radians(a)))-1, round(cy+5.2*math.sin(math.radians(a)))-1, 8, 2, 2, 1, ('orange','leaf','red','yellow','brown')[n], w.new())
    w.box(cx, cy, 9, 2, 2, 4, 'leaf3', w.new())
def tent(w, x, y, a, b, h, cs, rise=6):
    for px, py in ((x,y),(x+a-1,y),(x,y+b-1),(x+a-1,y+b-1)): w.box(px, py, 1, 1, 1, h, 'grey', w.new())
    i = w.new()
    for q in range(b):
        zz = h + int(rise*(1-abs((q-(b-1)/2)/((b-1)/2))))
        for p in range(a): c = cs[(p//4) % len(cs)]; w.put(x+p, y+q, zz, c, i); w.put(x+p, y+q, zz-1, c, i)
    for p in range(a):
        c = cs[(p//4) % len(cs)]; w.box(x+p, y+b, h-3, 1, 1, 4 if p % 4 in (1,2) else 3, c, i)
def flag(w, x, y, c, h=24):
    w.box(x, y, 1, 1, 1, h, 'dark', w.new()); i = w.new(); w.box(x+1, y, h-15, 6, 1, 16, c, i); w.box(x+3, y, h-11, 2, 1, 2, 'white', i); w.box(x+3, y, h-7, 2, 1, 4, 'white', i)
def scooter(w, x, y, c):
    i = w.new(); w.box(x+1, y, 1, 3, 2, 3, 'ink', i); w.box(x+11, y, 1, 3, 2, 3, 'ink', i); w.box(x+2, y-1, 3, 11, 4, 2, c, i); w.box(x+2, y-1, 5, 6, 4, 2, 'dark', i); w.box(x+11, y-1, 4, 2, 4, 6, c, i); w.box(x+11, y-2, 9, 1, 6, 1, 'ink', i)

QR = ["11101", "10110", "11011", "01101", "10111"]
def standee(w, x, y, h=17):
    i = w.new(); w.box(x, y, 1, 13, 2, h, 'blue', i); w.box(x+1, y+1, 3, 11, 1, h-3, 'white', i)
    for r, l in enumerate(QR):
        for q, v in enumerate(l):
            if v == '1': w.box(x+2+q*2-(q > 4), y+1, h-4-r*2, 2 if q < 4 else 1, 1, 2, 'ink', i)
    w.box(x+3, y+1, 4, 7, 1, 1, 'blue', i)

def room(w, night, spots):
    # ---- 社區活動中心：只蓋兩面牆，看得到裡面在寫企劃 ----
    i = w.new(); w.box(4, 26, 1, 52, 36, 1, 'wood', i); w.box(4, 26, 1, 52, 2, 22, 'snow', i); w.box(4, 26, 1, 2, 36, 22, 'snow', i); w.box(4, 27, 2, 52, 1, 2, 'grey', i)
    j = w.new(); w.box(4, 26, 23, 52, 2, 15, 'green', j); sign(w, '活動中心', 7, 27, 35, 'white')
    w.box(10, 28, 9, 11, 1, 9, 'lemon' if night else 'glass', w.new()); w.box(15, 28, 9, 1, 1, 9, 'white', w.n)
    b = w.new(); w.box(28, 28, 7, 22, 1, 13, 'white', b)
    for k, c in enumerate(('red','blue','yellow','leaf','pink','sky')): w.box(30+(k%3)*7, 28, 9+(k//3)*5, 5, 1, 4, c, b)
    k = w.new(); w.box(6, 34, 2, 4, 18, 13, 'wood', k)
    for n in range(8): w.box(8, 35+n*2, 9, 3, 2, 5, ('red','blue','green','yellow')[n%4], k); w.box(8, 35+n*2, 3, 3, 2, 5, ('yellow','sky','rose','green')[n%4], k)
    d = w.new(); w.box(20, 46, 7, 28, 9, 1, 'wood2', d)
    for px, py in ((20, 46), (46, 46), (20, 53), (46, 53)): w.box(px, py, 2, 2, 2, 5, 'wood2', d)
    if not night:
        pp = w.new(); w.box(22, 47, 8, 6, 6, 9, 'white', pp)
        for n in range(1, 9, 2): w.box(22, 47, 8+n, 6, 6, 1, 'steel', pp)
        w.box(41, 48, 8, 5, 5, 4, 'sky', w.new()); pose(w, 31, 39, 'write', 2, sit=True); spots['write'] = (33, 41, 15)
    lp = w.new(); w.box(31, 48, 8, 8, 5, 1, 'grey', lp); w.box(31, 52, 9, 8, 1, 4, 'steel', lp)

def build(night=False):
    w = World(); w.glow = set(); spots = {}
    # ---- 地面（圓角的島） ----
    for x in range(X):
        for y in range(Y):
            r = 16; ax = max(r-x, x-(X-1-r), 0); ay = max(r-y, y-(Y-1-r), 0)
            if ax*ax+ay*ay > r*r: continue
            sea = (y > 118 + 7*math.sin(x/13)) and x < 46 - (y-118)*.12 + 5*math.sin(y/7)
            if sea: c = 'water2' if (x*3+y*5) % 37 < 3 else 'water'
            elif 50 <= x < 124 and 4 <= y < 92 or 112 <= x and 34 <= y < 78: c = 'plaza2' if x % 12 == 0 or y % 12 == 0 else 'plaza'
            elif 78 <= y < 92 and x >= 6 or 50 <= x < 64 and y >= 78: c = 'path'
            else: c = 'grass2' if (x*5+y*11) % 29 < 2 else 'grass'
            w.c[x, y, 0] = P[c]; w.o[x, y, 0] = 1; w.g[x, y, 0] = True
    room(w, night, spots)
    # ---- 大樹下泡茶：訪談 ----
    tree(w, 14, 98, 10, 11, 1); 
    tb = w.new(); w.box(25, 100, 1, 9, 9, 4, 'wood2', tb); w.box(24, 99, 5, 11, 11, 1, 'wood', tb); w.box(27, 102, 6, 3, 3, 2, 'brown', w.new()); w.box(31, 105, 6, 1, 1, 1, 'white', w.new()); w.box(26, 106, 6, 1, 1, 1, 'white', w.new())
    for px, py in ((27, 91), (14, 102)): stool(w, px, py, 'red')
    if not night:
        person(w, 27, 91, 3, 'y', 'purple', 'dark', 'skin2', 'silver', 'bun', sit=True); person(w, 15, 102, 3, 'x', 'cream', 'dark', 'skin3', 'silver', 'bald', sit=True)
        pose(w, 38, 97, 'visit'); spots['visit'] = (39, 97, 13)
    # ---- 舞台、大螢幕 ----
    s = w.new(); w.box(56, 6, 1, 52, 20, 5, 'wood', s); w.box(56, 25, 1, 52, 1, 5, 'red', s)
    for k in range(56, 108, 4): w.box(k, 25, 5, 2, 1, 1, 'yellow', s)
    f = w.new(); w.box(60, 7, 6, 44, 2, 32, 'dark', f); w.box(62, 9, 9, 40, 1, 27, 'navy' if night else 'white', f)
    if not night:
        cs = ['pink','sky','lemon','leaf2','rose','orange','purple','water']
        for k in range(18):
            px, pz = 64+(k % 6)*6+(k % 6 > 5), 11+(k//6)*8; w.box(px, 9, pz, 5, 1, 7, cs[(k*5+k//6) % 8], f); w.box(px+1, 9, pz+2, 3, 1, 2, 'skin', f); w.box(px+1, 9, pz+4, 3, 1, 1, 'hair', f)
    else: 
        for r, q in zip(*np.nonzero(glyphs('謝謝'))): w.put(70+q, 9, 28-r, 'yellow', f)
    if night: w.glow.add(f)
    for px in (57, 105): w.box(px, 8, 6, 3, 4, 14, 'ink', w.new()); w.box(px, 12, 8, 3, 1, 3, 'dark', w.n); w.box(px, 12, 14, 3, 1, 3, 'dark', w.n)
    if not night: person(w, 76, 16, 6, 'y', 'red', 'red', arm='one', style='bun'); person(w, 86, 16, 6, 'y', 'dark', 'dark')
    # ---- 紅布圓桌 ----
    for n, (cx, cy) in enumerate(((66, 42), (92, 42), (78, 62), (106, 62))):
        if night and n in (1, 2): continue
        banquet(w, cx, cy, cloth=('red','rose','red','rose')[n])
        if night: continue
        seat = [(-13, -2, 'x'), (-2, -13, 'y'), (8, -2, '-x'), (-2, 8, '-y')]
        for m, (dx, dy, fc) in enumerate(seat):
            stool(w, cx+dx, cy+dy, 'red' if (m+n) % 3 else 'blue')
            if (m+n*2) % 5 != 4: person(w, cx+dx, cy+dy, 3, fc, ['sky','lemon','white','purple','leaf2','orange','pink'][(m*3+n*5) % 7], ['navy','dark','brown'][(m+n) % 3], ['skin','skin2','skin3'][(m+n) % 3], ['hair','brown','silver'][(m*2+n) % 3], ['short','long','bun'][(m+n) % 3], sit=True, arm='up' if (n, m) in ((0,1),(2,0)) else 'down')
    if night:
        for k in range(5): stool(w, 84, 46, 'red', 1+k*3)
        for k in range(4): stool(w, 92, 50, 'blue', 1+k*3)
    # ---- 控台 ----
    if not night:
        c = w.new(); w.box(114, 20, 1, 8, 13, 6, 'dark', c); w.box(114, 20, 7, 8, 13, 1, 'steel', c); sc = w.new(); w.box(115, 22, 8, 1, 9, 6, 'ink', sc); w.box(116, 23, 9, 1, 7, 4, 'rose', sc)
        for k in range(5): w.box(119, 21+k*2, 8, 1, 1, 1, ('red','yellow','leaf','sky','red')[k], w.new())
        pose(w, 123, 24, 'console'); spots['console'] = (125, 26, 13)
    # ---- 市集帳篷：紅白藍、綠白 ----
    for n, (tx, ty, cs) in enumerate(((132, 6, ('red','white','blue','white')), (154, 8, ('green','white','yellow','white')))):
        tent(w, tx, ty, 20, 16, 19, cs); t = w.new(); w.box(tx+2, ty+11, 1, 16, 5, 6, ('sky','lemon')[n], t); w.box(tx+1, ty+10, 7, 18, 7, 1, 'white', t)
        for k in range(5): w.box(tx+3+k*3, ty+12, 8, 2, 3, 2, (('orange','leaf','red','purple','yellow'),('rose','cream','brown','rose','cream'))[n][k], w.new())
        if not night: person(w, tx+7, ty+4, 1, 'y', ('white','pink')[n], 'brown', 'skin2', style=('short','bun')[n])
    if not night:
        standee(w, 132, 42); pose(w, 149, 44, 'play'); spots['play'] = (151, 46, 13)
        for px, py, fc, sh, st, hr in ((136, 58, '-y', 'orange', 'short', 'hair'), (146, 60, '-y', 'pink', 'long', 'brown'), (165, 50, 'y', 'leaf2', 'short', 'hair')):
            person(w, px, py, 1, fc, sh, 'navy', arm='fwd', style=st, hair=hr); ph = w.new(); q = -2 if fc == '-y' else 6; w.box(px+1, py+q, 6, 3, 1, 4, 'ink', ph)
    # ---- 店面和正在組的大網頁 ----
    i = w.new(); w.box(128, 84, 1, 38, 20, 20, 'cream', i); w.box(127, 83, 21, 40, 22, 2, 'blue', i); w.box(131, 104, 1, 9, 1, 14, 'glass', i); w.box(143, 104, 6, 20, 1, 10, 'glass', i); w.box(142, 104, 5, 22, 3, 1, 'wood', i)
    aw = w.new()
    for p in range(38):
        for q in range(5): w.put(128+p, 104+q, 18-q//2, 'yellow' if (p//3) % 2 else 'white', aw)
    b = w.new(); w.box(134, 98, 23, 30, 2, 24, 'ink', b); w.box(135, 99, 24, 28, 1, 22, 'white', b); w.box(135, 99, 42, 28, 1, 4, 'steel', b)
    for k, cc in enumerate(('red','yellow','leaf')): w.box(137+k*3, 99, 43, 2, 1, 2, cc, b)
    w.box(137, 99, 32, 13, 1, 8, 'pink', b); w.box(152, 99, 38, 9, 1, 2, 'ink', b); w.box(152, 99, 35, 7, 1, 1, 'grey', b); w.box(152, 99, 33, 8, 1, 1, 'grey', b); w.box(152, 99, 29, 6, 1, 2, 'blue', b)
    if not night:
        w.box(137, 99, 26, 6, 1, 4, 'lemon', b); w.box(144, 99, 26, 6, 1, 4, 'sky', b)
        ld = w.new(); w.box(167, 106, 1, 1, 1, 22, 'orange', ld); w.box(171, 106, 1, 1, 1, 22, 'orange', ld); [w.box(167, 106, k, 5, 1, 1, 'orange', ld) for k in range(3, 23, 4)]
        pose(w, 123, 99, 'web', 23); spots['web'] = (125, 101, 35)
        person(w, 146, 114, 1, '-y', 'orange', 'dark', arm='up')
    # ---- 舞獅和拍照 ----
    if not night:
        l = w.new(); w.box(84, 110, 4, 22, 8, 6, 'red', l); 
        for k in range(84, 106, 4): w.box(k, 110, 4, 1, 8, 7, 'yellow', l); w.box(k, 118, 3, 3, 1, 3, 'white', l)
        for px in (86, 101): w.box(px, 112, 1, 2, 4, 3, 'yellow', w.new())
        hd = w.new(); w.box(70, 106, 4, 16, 13, 13, 'red', hd); w.box(70, 119, 4, 16, 1, 2, 'white', hd); w.box(72, 119, 6, 12, 1, 3, 'ink', hd); w.box(73, 119, 8, 2, 1, 1, 'white', hd); w.box(81, 119, 8, 2, 1, 1, 'white', hd)
        w.box(70, 119, 9, 16, 2, 2, 'yellow', hd); w.box(76, 121, 9, 4, 1, 3, 'orange', hd)
        for px in (70, 79): w.box(px, 119, 11, 7, 1, 5, 'white', hd); w.box(px+2, 120, 11, 3, 1, 4, 'ink', hd); w.box(px+2, 120, 14, 1, 1, 1, 'white', hd); w.box(px, 119, 16, 7, 2, 1, 'leaf2', hd)
        w.box(68, 110, 13, 2, 5, 5, 'yellow', hd); w.box(86, 110, 13, 2, 5, 5, 'yellow', hd); w.box(70, 106, 17, 16, 4, 2, 'white', hd); w.box(76, 111, 17, 4, 4, 5, 'leaf2', hd); w.box(74, 111, 1, 6, 5, 3, 'yellow', w.new())
        dr = w.new(); w.disc(112, 104, 2, 4, 5, 'red', dr); w.disc(112, 104, 7, 4, 1, 'cream', dr); person(w, 117, 98, 1, 'y', 'yellow', 'red', arm='up')
        pose(w, 54, 116, 'photo'); spots['photo'] = (56, 118, 13)
        for px, py, fc, sh, st in ((92, 128, '-y', 'sky', 'short'), (100, 130, '-y', 'lemon', 'long'), (108, 126, '-y', 'leaf2', 'bun')): person(w, px, py, 1, fc, sh, 'brown', arm='up' if px == 100 else 'down', style=st)
    # ---- 小發財車 ----
    tr = w.new(); tx, ty = 128, 128; w.box(tx+2, ty+1, 1, 4, 12, 4, 'ink', tr); w.box(tx+22, ty+1, 1, 4, 12, 4, 'ink', tr); w.box(tx, ty, 3, 30, 13, 3, 'blue', tr); w.box(tx+19, ty, 6, 11, 13, 10, 'blue', tr); w.box(tx+29, ty+2, 10, 1, 9, 4, 'glass', tr); w.box(tx+21, ty+12, 10, 6, 1, 4, 'glass', tr); w.box(tx+29, ty+1, 6, 1, 2, 2, 'lemon', tr); w.box(tx+29, ty+10, 6, 1, 2, 2, 'lemon', tr); w.box(tx, ty, 6, 18, 1, 4, 'sky', tr); w.box(tx, ty+12, 6, 18, 1, 4, 'sky', tr); w.box(tx, ty, 6, 1, 13, 4, 'sky', tr)
    for k in range(3 if night else 2): stool(w, tx+3, ty+4, 'red', 6+k*3); stool(w, tx+10, ty+4, 'blue' if k % 2 else 'red', 6+k*3)
    if night: pose(w, 158, 122, 'bye'); spots['bye'] = (160, 124, 13)
    # ---- 點綴 ----
    for k, (fx, fy, c) in enumerate(((58, 94, 'red'), (68, 94, 'green'), (78, 94, 'yellow'), (44, 140, 'blue'))): flag(w, fx, fy, c)
    palm(w, 44, 8, 30); palm(w, 170, 40, 24); palm(w, 30, 8, 22)
    tree(w, 168, 118, 7, 7); tree(w, 112, 144, 7, 7, 1); tree(w, 74, 144, 6, 6); tree(w, 9, 76, 6, 6); dog = w.new(); w.box(96, 146, 3, 7, 3, 3, 'hair', dog); w.box(102, 146, 5, 4, 3, 3, 'hair', dog); w.box(96, 147, 6, 1, 1, 2, 'hair', dog); [w.box(px, 146, 1, 1, 3, 2, 'hair', dog) for px in (96, 102)]
    scooter(w, 108, 82, 'sky'); scooter(w, 92, 82, 'orange')
    bo = w.new(); w.box(12, 130, 1, 20, 8, 3, 'white', bo); w.box(10, 131, 2, 2, 6, 2, 'white', bo); w.box(32, 131, 2, 2, 6, 2, 'white', bo); w.box(12, 130, 4, 20, 8, 1, 'blue', bo); w.box(14, 132, 4, 16, 4, 1, 'wood', bo); w.box(20, 131, 5, 7, 6, 6, 'cream', bo); w.box(19, 130, 11, 9, 8, 1, 'red', bo)
    w.wire = []; w.bulb = []
    for a, b in (((60, 32, 32), (60, 78, 28)), ((60, 32, 32), (120, 36, 32)), ((60, 78, 28), (120, 76, 28)), ((60, 32, 32), (120, 76, 28))):
        pts = [tuple(p+(q-p)*t/24 - (9*4*t/24*(1-t/24)*.5 if n == 2 else 0) for n, (p, q) in enumerate(zip(a, b))) for t in range(25)]
        w.wire.append(pts); w.bulb += [(p, ('red','yellow','blue','leaf2')[k % 4]) for k, p in enumerate(pts[2:-1:3])]
    for px, py, h in ((60, 32, 32), (60, 78, 28), (120, 36, 32), (120, 76, 28)): w.box(px, py, 1, 1, 1, h, 'dark', w.new())
    return w, spots

def render(w, night=False):
    occ = w.o > 0; xs, ys, zs = np.nonzero(occ); pad = np.pad(occ, ((0,1),(0,1),(0,1)))
    vis = ~pad[xs+1, ys, zs] | ~pad[xs, ys+1, zs] | ~pad[xs, ys, zs+1]; xs, ys, zs = xs[vis], ys[vis], zs[vis]
    sh = np.zeros(len(xs), bool)                                               # 影子往右下落
    for k in range(1, 24):
        for q in (2*k-1, 2*k):
            a, b = xs-k, zs+q; ok = (a >= 0) & (b < Z); sh[ok] |= occ[a[ok], ys[ok], b[ok]]
    ox, oy = Y*2+4, Z*2+4; W, H = (X+Y)*2+12, X+Y+Z*2+14
    img = np.zeros((H, W, 4), np.uint8); ids = np.zeros((H, W), np.int32); dep = np.full((H, W), -1, np.int32); lit = np.zeros((H, W), bool)
    order = np.argsort(xs+ys+zs, kind='stable'); xs, ys, zs, sh = xs[order], ys[order], zs[order], sh[order]; d = xs+ys+zs
    col = w.c[xs, ys, zs].astype(float); oid = w.o[xs, ys, zs]; cuts = np.nonzero(np.diff(d))[0]+1
    S = np.array([.80, .86, .93])
    if night:
        lights = [(60, 32, 24, 1.0), (60, 78, 22, 1.0), (120, 36, 24, 1.0), (120, 76, 22, 1.0), (90, 56, 20, 1.1), (82, 20, 26, 1.2), (30, 44, 18, 1.4), (148, 112, 12, 1.0), (163, 134, 8, .8), (22, 134, 10, .6)]
        warm = np.zeros(len(xs))
        for lx, ly, lz, pw in lights: warm += pw/(1+((xs-lx)**2+(ys-ly)**2+(zs-lz)**2)/260)
        warm = np.clip(warm, 0, 1.15)[:, None]; col = np.clip(col*(np.array([.36,.44,.74])*(1-warm*.55)+np.array([1.0,.86,.62])*warm*.82), 0, 255)
        glow = np.isin(oid, list(w.glow)); col[glow] = w.c[xs, ys, zs][glow]; sh &= ~glow
    top = np.where(sh[:, None], col*S, col); lf = np.where(sh[:, None], col*[.80,.84,.90], col*[.92,.93,.96]); rt = col*[.74,.78,.86]
    for idx in np.split(np.arange(len(xs)), cuts):
        sx, sy = (xs[idx]-ys[idx])*2+ox, xs[idx]+ys[idx]-zs[idx]*2+oy
        for c, pts in ((top, [(p, 0) for p in range(4)]), (lf, [(0,1),(1,1),(0,2),(1,2)]), (rt, [(2,1),(3,1),(2,2),(3,2)])):
            for px, py in pts: img[sy+py, sx+px, :3] = c[idx]; img[sy+py, sx+px, 3] = 255; ids[sy+py, sx+px] = oid[idx]; dep[sy+py, sx+px] = d[idx]
    for c in range(W):                                                         # 島的厚度
        g = np.nonzero(ids[:, c] == 1)[0]
        if len(g) and g[-1]+7 < H and ids[g[-1]+1, c] == 0:
            b = g[-1]; e = np.array(P['soil'] if not night else (70, 66, 92))*(1 if c < (X-Y)*2+ox else .84); img[b+1:b+7, c, :3] = e; img[b+1:b+7, c, 3] = 255; ids[b+1:b+7, c] = -1; dep[b+1:b+7, c] = 0
    line = np.zeros((H, W), bool)
    for ax, st in ((0,1),(0,-1),(1,1),(1,-1)):
        q, e = np.roll(ids, st, ax), np.roll(dep, st, ax); line |= (ids != 0) & (q != ids) & ((q == 0) | (ids > 1) | (ids == -1)) & ((q <= 1) | (dep > e))
    img[line, :3] = INK if not night else (22, 24, 44)
    im = Image.fromarray(img); dr = ImageDraw.Draw(im); pj = lambda p: (round((p[0]-p[1])*2+ox+2), round(p[0]+p[1]-p[2]*2+oy))
    for pts in getattr(w, 'wire', []): dr.line([pj(p) for p in pts], fill=INK+(255,), width=1)
    for p, c in getattr(w, 'bulb', []): a, b = pj(p); dr.rectangle((a-1, b, a+1, b+3), fill=P['lemon' if night else c]+(255,), outline=None if night else INK+(255,)) if night else (dr.rectangle((a-2, b, a+2, b+4), fill=INK+(255,)), dr.rectangle((a-1, b+1, a+1, b+3), fill=P[c]+(255,)))
    return im, (ox, oy)

if __name__ == '__main__':
    FONT = ImageFont.truetype(sys.argv[1], 12); out = sys.argv[2]; info = {}
    for nm, nt in (('day', False), ('night', True)):
        w, sp = build(nt); im, (ox, oy) = render(w, nt); bb = im.getbbox(); im = im.crop(bb)
        info[nm] = dict(size=im.size, spots={k: ((x-y)*2+ox-bb[0]+2, x+y-z*2+oy-bb[1]) for k, (x, y, z) in sp.items()}); im.save(f'{out}/scene-{nm}.png')
    w = World(); w.glow = set(); room(w, False, {}); im, _ = render(w); im.crop(im.getbbox()).save(f'{out}/room.png')
    for k in ('write','visit','console','play','web','photo','bye'):
        w = World(); w.glow = set(); pose(w, 60, 60, k)
        if k == 'write': i = w.new(); w.box(60, 66, 5, 8, 4, 1, 'steel', i); w.box(60, 69, 6, 8, 1, 4, 'grey', i)
        im, _ = render(w); im.crop(im.getbbox()).save(f'{out}/amei-{k}.png')
    json.dump(info, open(f'{out}/spots.json', 'w')); print(info)
