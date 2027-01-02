"""
Menyusun sprite Teemo dari scripts/teemo/referensi.webp ke public/teemo/.
Tiap pose dipotong dari latarnya, hidungnya dihitamkan, dikecilkan ke kisi piksel, lalu warnanya dibatasi ke satu palet.
Hasil: teemo-terang.png, teemo-gelap.png (dengan tepi abu), intip.png (kejutan), hati/bebek/bantal.png, dan
src/assets/teemo.json (baris, jumlah frame, kecepatan).
Jalankan dari folder proyek: python3 scripts/teemo/gen.py   (perlu numpy, pillow, scipy)
"""
import json
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

CW, CH = 76, 64  # ukuran satu sel frame
OUT = 'public/teemo/'
PAL = np.array([[0x0d, 0x0b, 0x0e], [0x24, 0x21, 0x25], [0x31, 0x2d, 0x31], [0x45, 0x40, 0x44], [0x8a, 0x5a, 0x62], [0xb0, 0x78, 0x7e],
                [0xd8, 0xd6, 0x4e], [0x8c, 0x88, 0x38], [0xff, 0xff, 0xff], [0x5a, 0x50, 0x52], [0xd9, 0x4f, 0x6b], [0x9c, 0x2f, 0x4b], [0xf0, 0x84, 0x94]], float)
RIM = (0x6f, 0x6a, 0x78, 255)
SRC = np.asarray(Image.open('scripts/teemo/referensi.webp').convert('RGB')).astype(float)
R, G, B = SRC[..., 0], SRC[..., 1], SRC[..., 2]
LUM, SAT = SRC @ np.array([.3, .59, .11]), SRC.max(2) - SRC.min(2)

def resize(q, w, h):
    return np.array(Image.fromarray(q.astype('float32')).resize((w, h), Image.BOX))

def find():
    lab, n = nd.label((LUM < 95) & (SAT < 40), np.ones((3, 3)))
    out = []
    for i, s in enumerate(nd.find_objects(lab), 1):
        m = lab == i
        if m.sum() < 1500: continue
        full = nd.binary_fill_holes(m)
        hl, hn = nd.label(full & ~m)
        for j in range(1, hn + 1):  # celah antarkaki berisi latar atau bayangan, bukan mata atau telinga
            h = hl == j
            if h.sum() > 6 and np.median(LUM[h]) > 185 and np.median(SAT[h]) < 40: full &= ~h
        out.append((s[0].start // 60, s[1].start, full))
    out.sort(key=lambda t: t[:2])
    return [o[2] for o in out]

MASKS = find()
assert len(MASKS) == 49

def eye(k):
    y, x = np.where(MASKS[k] & (G - B > 60) & (R - B > 60))
    return round(y.mean()), round(x.mean())

def patch_ear(k, src):
    """Pose 31 dan 32 kehilangan telinga jauhnya; salin dari pose jalan yang kepalanya sama."""
    (y0, x0), (y1, x1) = eye(k), eye(src)
    a, b = np.s_[y0 - 50:y0 - 13, x0 - 9:x0 + 15], np.s_[y1 - 50:y1 - 13, x1 - 9:x1 + 15]
    m = MASKS[src][b]
    SRC[a] = np.where(m[..., None], SRC[b], SRC[a])
    MASKS[k][a] |= m

patch_ear(31, 11)
patch_ear(32, 11)

def draw_eye(idx, cx, cy, rx, ry, dx=0, pupil=.62, lid=0):
    """Mata bulat: iris kuning, pupil besar, satu kilau. `lid` 0..1 menutup dari atas."""
    yy, xx = np.mgrid[:idx.shape[0], :idx.shape[1]]
    ball = ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2 <= 1.05
    hole = ((xx - cx - dx) / (rx * pupil)) ** 2 + ((yy - cy + ry * .12) / (ry * (pupil + .12))) ** 2 <= 1
    idx[ball] = 6
    idx[ball & (yy > cy + ry * .62)] = 7
    idx[ball & hole] = 0
    g = max(1, round(rx / 4))
    y, x = round(cy - ry * .5), round(cx + dx - rx * .2)
    idx[y:y + g, x:x + g] = 8
    if lid: idx[ball & (yy < cy - ry + 2 * ry * lid)] = -1

def pose(k, scale, yarn=False, yawn=False, flip=False, breath=False, tail=False, shut=False, rot=0, tuck=0, look=0):
    """Satu pose sebagai array indeks palet (-1 = transparan)."""
    m = MASKS[k]
    ball = np.zeros_like(m)
    if yarn:
        ys, xs = np.where(m)
        red = (R - G > 45) & (LUM < 190)
        red[:, :xs.min()] = red[:, xs.max() + 45:] = red[:(ys.min() + ys.max()) // 2] = red[ys.max() + 8:] = False
        ball = nd.binary_closing(nd.binary_opening(red), iterations=2) & ~m
    a = m | ball
    ys, xs = np.where(a)
    cut = np.s_[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    c, m, ball = SRC[cut].copy(), m[cut], ball[cut]
    lum, sat = c.mean(2), c.max(2) - c.min(2)
    c[m & ~nd.binary_erosion(m, iterations=2) & (lum > 60) & (sat < 45)] = PAL[0]  # tepi yang tercampur latar
    if rot:
        c[~m] = PAL[0]
        turn = lambda q, how: np.array(Image.fromarray(q).rotate(rot, how, expand=True))
        c = turn(c.clip(0, 255).astype('uint8'), Image.BICUBIC).astype(float)
        m = turn((m * 255).astype('uint8'), Image.BILINEAR) > 127
        keep = np.s_[np.where(m.any(1))[0][0]:np.where(m.any(1))[0][-1] + 1, np.where(m.any(0))[0][0]:np.where(m.any(0))[0][-1] + 1]
        c, m = c[keep], m[keep]
    h, w = [round(v * scale) for v in m.shape]
    yel = resize(m & (c[..., 1] - c[..., 2] > 35) & (c[..., 0] - c[..., 2] > 35), w, h)
    yel[round(h * .62):] = 0  # mata selalu di bagian atas
    nose = resize(m & (c[..., 0] - c[..., 1] > 45) & (c[..., 0] - c[..., 2] > 35) & (c[..., 1] - c[..., 2] < 25), w, h)
    den = resize(m, w, h)
    col = np.stack([resize(c[..., i] * m, w, h) for i in range(3)], -1) / np.maximum(den, .01)[..., None]
    idx = ((col[:, :, None] - PAL[:10]) ** 2).sum(-1).argmin(-1)
    near = nd.binary_dilation(yel > .12, iterations=2)
    pink = (idx == 4) | (idx == 5)
    shine = resize(m & (c.min(2) > 190), w, h)
    idx[near & pink] = 0
    idx[idx == 8] = 9  # putih hanya untuk kilau di dalam mata, bukan di hidung atau celah kaki
    idx[near & (nose > .2)] = 9
    idx[yel > .18] = 7
    idx[yel > .42] = 6
    el, _ = nd.label(nd.binary_dilation(yel > .12), np.ones((3, 3)))
    for e in nd.find_objects(el):  # satu titik kilau per mata, di tempat paling terang
        g = np.where((nose[e] < .1) & (yel[e] < .42), shine[e], 0)
        if g.size >= 20 and g.max() > .04:
            y, x = np.unravel_index(g.argmax(), g.shape)
            idx[e[0].start + y, e[1].start + x] = 8
    pl, pn = nd.label(((idx == 4) | (idx == 5)), np.ones((3, 3)))
    for i in range(1, pn + 1):  # gumpalan pink kecil = hidung; yang besar = telinga
        if (pl == i).sum() <= 7: idx[pl == i] = 9
    if look:  # pupil bergeser ke kiri (-1) atau kanan (1)
        for e in nd.find_objects(el):
            x0, x1, y1 = e[1].start + 1, e[1].stop - 1, e[0].stop - 1
            draw_eye(idx, (x0 + x1 - 1) / 2, y1 - 2.9, (x1 - x0) / 2, 2.9, look * 1.1, .55)
    if shut:  # mata terpejam di pose yang sama, supaya badan tidak bergeser
        el, _ = nd.label(nd.binary_dilation(yel > .12, iterations=2), np.ones((3, 3)))
        for e in nd.find_objects(el):
            idx[e] = np.where(idx[e] == 9, 9, 2)
            y, x0, x1 = (e[0].start + e[0].stop) // 2 + 1, e[1].start + 2, e[1].stop - 2
            idx[y, x0:x1] = 0
            idx[y - 1, [x0 - 1, x1]] = 0
    solid = den > .5
    edge = solid & ~nd.binary_erosion(solid)
    idx[edge & np.isin(idx, [1, 2, 3, 9])] = 0
    idx[~solid] = -1
    if yawn:
        mid = np.zeros_like(solid)
        mid[round(h * .3):round(h * .48), w // 2 - 12:w // 2 + 4] = True
        ny, nx = [round(v.mean()) for v in np.where((idx == 9) & mid)]
        for y, (half, c1) in enumerate(((1, 0), (2, 11), (2, 10), (2, 10), (1, 0))): idx[ny + 2 + y, nx - half:nx + half + 1] = c1
    if yarn:
        b = resize(ball, w, h) > .5
        tone = resize(LUM[cut] * ball, w, h) / np.maximum(resize(ball, w, h), .01)
        idx[b & ~solid] = np.where(tone > 128, 12, np.where(tone < 92, 11, 10))[b & ~solid]
        idx[b & ~solid & ~nd.binary_erosion(b | solid)] = 11
    if tail:  # ujung ekor di sisi kanan naik satu piksel
        t = idx[h // 2:, w - 9:].copy()
        idx[h // 2 - 1:h - 1, w - 9:] = np.where(t >= 0, t, idx[h // 2 - 1:h - 1, w - 9:])
        idx[h - 1, w - 9:] = -1
    if tuck:  # kaki terlipat: buang beberapa baris di tengah kaki
        idx = np.delete(idx, range(h - 4 - tuck, h - 4), 0)
    if breath:  # satu baris dada hilang: kepala turun sepiksel
        idx = np.delete(idx, round(h * .58), 0)
    return idx[:, ::-1] if flip else idx

yy, xx = np.mgrid[:CH, :CW]
def limb(out, points, color=2):
    """Ruas membulat lewat titik-titik (x, y, jari-jari), dengan garis tepi gelap."""
    d = np.full((CH, CW), 99.)
    for (x0, y0, r0), (x1, y1, r1) in zip(points, points[1:]):
        dx, dy = x1 - x0, y1 - y0
        t = np.clip(((xx - x0) * dx + (yy - y0) * dy) / (dx * dx + dy * dy), 0, 1)
        d = np.minimum(d, np.hypot(xx - x0 - t * dx, yy - y0 - t * dy) - (r0 + t * (r1 - r0)))
    out[d <= 0] = 0
    out[d <= -1] = color
    return d

def puff(cell):
    """Bulu mengembang: tepi siluet tumbuh jadi gerigi runcing. Telinga (bagian teratas) dibiarkan."""
    solid = cell >= 0
    dist, (iy, ix) = nd.distance_transform_edt(~solid, return_indices=True)
    amp = np.array([5.2, 4, 2.9, 1.9, 2.9, 4])[(ix + 2 * iy) % 6]
    amp[iy < np.where(solid)[0].min() + 11] = 0
    face = nd.distance_transform_edt(~np.isin(cell, [6, 7])) if np.isin(cell, [6, 7]).any() else np.full(cell.shape, 99)
    amp[face[iy, ix] < 11] = np.minimum(amp, 1.5)[face[iy, ix] < 11]  # muka tetap terbaca
    grown = solid | nd.binary_opening(solid | (dist <= amp), np.ones((2, 2)))
    grown[:, [0, -1]] = False
    grown[0] = False
    rim = solid & nd.binary_dilation(~solid) & (cell == 0) & (amp > 0)  # garis tepi lama menjadi bulu
    edge = grown & nd.binary_dilation(~grown, border_value=0)
    out = np.where(grown & ~solid | rim, 2, cell)
    out[edge & (~solid | rim)] = 0
    return out

def groom(k):
    """Mandi: duduk memejam, menjilat satu kaki depan (0-1), lalu mengusapkannya ke pipi (2-3)."""
    out = place([pose(4, SIT(4), shut=True)])[0]
    top = CH - 52
    cols = np.where(out[top:top + 20] >= 0)[1]
    c = (cols.min() + cols.max()) / 2
    if k < 2:
        out[top + 22:top + 24, round(c) - 1:round(c) + 2] = 12  # lidah
        limb(out, [(c - 7, top + 36, 4), (c - 1.5, top + (26.5 if k else 28.5), 3.6)])
        if k: out[top + 24, round(c) - 1:round(c) + 1] = 12
    else:
        limb(out, [(c - 8, top + 36, 4), (c - 11, top + 26, 3.6), (c - 8, top + (20 if k == 2 else 14), 3.8)])
    return out

def hang(swing):
    """Diangkat di ketiak: menghadap depan, tangan terentang, badan memanjang, kaki dan ekor menjuntai.
    Kepalanya dari pose duduk; sisanya digambar di sini. `swing` -1..1 mengayun badan bawah, kepala tetap di tempat."""
    out = np.full((CH, CW), -1)
    c, s = 37.5, swing * 3
    hip = c + s
    limb(out, [(hip + 4, 47, 2.6), (hip + 11 + s, 51, 2.6), (hip + 14 + s * 1.6, 57, 2.8)], 1)  # ekor di belakang
    limb(out, [(c - 6, 30, 4.2), (c - 17, 29 + swing, 3.8), (c - 27, 26 + swing * 2, 4)])       # tangan
    limb(out, [(c + 6, 30, 4.2), (c + 17, 29 - swing, 3.8), (c + 27, 26 - swing * 2, 4)])
    body = limb(out, [(c, 29, 8.4), (c + s * .4, 37, 7.8), (hip, 44, 8.8)])
    legs = [(hip - 4.6, 45, 4.4), (hip - 7 + s * .7, 58.5, 3.4)], [(hip + 4.6, 45, 4.4), (hip + 7 + s * .7, 56.5, 3.4)]
    legs = np.minimum(limb(out, legs[0]), limb(out, legs[1]))
    # Sambungan tangan dan kaki tanpa garis, lalu beberapa helai bulu yang mengilap.
    out[(legs <= -1) | (body <= -1)] = 2
    for x in (c - 8, c + 8): out[np.hypot(xx - x, yy - 30) <= 3] = 2
    for x, y in ((-3, 34), (2, 36), (-1, 39), (3, 41), (-4, 42), (0, 45), (-6, 50), (6, 49)): out[y:y + 2, round(c + x + s * (y - 30) / 16)] = 3
    for side in (-1, 1):  # telapak: satu bantalan dan dua jari
        px, py = round(c + side * 27.5), round(26 - side * swing * 2)
        out[py:py + 2, px - 1:px + 2] = 4
        out[py - 2, [px - 1, px + 1]] = 4
    head = pose(4, SIT(4))[:27].copy()
    x0, x1 = [int(v) for v in (np.where(head[:20] >= 0)[1].min(), np.where(head[:20] >= 0)[1].max())]
    hy, hx = np.mgrid[:head.shape[0], :head.shape[1]]
    head[(hy > 15) & (((hx - (x0 + x1) / 2) / ((x1 - x0) / 2 + .5)) ** 2 + ((hy - 15) / 11) ** 2 > 1)] = -1
    edge = (head >= 0) & nd.binary_dilation(head < 0, border_value=1) & (hy > 15)
    head[edge] = 0
    ys, xs = np.where(head >= 0)
    out[ys + 1, xs + round(c - (x0 + x1) / 2)] = head[ys, xs]
    return out

def place(frames):
    """Kaki di baris terbawah; posisi mendatar disamakan dengan frame sebelumnya supaya badan tidak meloncat."""
    out = []
    for f in frames:
        h, w = f.shape
        if (h, w) == (CH, CW):
            out.append(f)
            continue
        best = None
        for x in range(1, CW - w):
            cell = np.full((CH, CW), -1)
            cell[CH - h:, x:x + w] = f
            score = ((cell >= 0) & (out[-1] >= 0)).sum() if out else -abs(x + w / 2 - CW / 2)
            if best is None or score > best[0]: best = (score, cell)
        assert best, f'pose terlalu lebar: {w}'
        out.append(best[1])
    return out

SIT = lambda k: 52 / np.ptp(np.where(MASKS[k])[0])
A = .433
P = lambda k, scale, **opt: (k, scale, opt)
ANIMS = {  # nama: (pose, frame per detik, [angkat per frame dalam piksel sprite]). Semua menghadap kanan.
    'duduk': ([P(4, SIT(4)), P(4, SIT(4), tail=True), P(4, SIT(4), tail=True, breath=True), P(4, SIT(4), breath=True)], 2),
    'lirik-kiri': ([P(4, SIT(4), look=-1), P(4, SIT(4), look=-1, tail=True), P(4, SIT(4), look=-1, tail=True, breath=True), P(4, SIT(4), look=-1, breath=True)], 2),
    'lirik-kanan': ([P(4, SIT(4), look=1), P(4, SIT(4), look=1, tail=True), P(4, SIT(4), look=1, tail=True, breath=True), P(4, SIT(4), look=1, breath=True)], 2),
    'kedip': ([P(4, SIT(4)), P(4, SIT(4), shut=True), P(4, SIT(4))], 9),
    'menoleh': ([P(21, SIT(21)), P(24, SIT(24))], 1),
    'jalan': ([P(10, A), P(11, A), P(12, A), P(13, A * 1.03), P(14, A), P(15, A)], 9),
    'lari': ([P(16, A), P(18, A * 1.05, rot=-7), P(32, A, rot=-16, tuck=5), P(32, A, rot=-6, tuck=5), P(20, A * 1.12, rot=6)], 12, [3, 1, 1, 2, 2]),
    'lompat': ([P(31, A), P(16, A, rot=32), P(17, A * 1.02, rot=14), P(18, A * 1.05, rot=-8), P(16, A, rot=-24), P(31, A)], 8, [0, 6, 15, 15, 6, 0]),
    'gantung': ([P('gantung', -1), P('gantung', 0), P('gantung', 1), P('gantung', 0)], 4),
    'dielus': ([P(43, SIT(43)), P(44, SIT(44)), P(45, SIT(45)), P(44, SIT(44))], 4),
    'main': ([P(k, A, yarn=True) for k in (36, 37, 38, 39, 40)], 5),
    'regang': ([P(41, .42, flip=True), P(42, .42, flip=True), P(33, .4, flip=True), P(34, .4, flip=True)], 3),
    'menguap': ([P(4, SIT(4)), P(4, SIT(4), shut=True), P(4, SIT(4), shut=True, yawn=True), P(4, SIT(4), shut=True, yawn=True, breath=True), P(4, SIT(4), shut=True)], 3),
    'tidur': ([P(5, .415, flip=True), P(5, .415, flip=True, breath=True)], 1),
}

def frames(poses):
    """Semua frame satu gerakan. Opsi `puff` mengembangkan bulunya setelah ditempatkan di sel."""
    cells = place([{'gantung': hang, 'mandi': groom}[k](q) if isinstance(k, str) else pose(k, q, **{n: v for n, v in opt.items() if n != 'puff'}) for k, q, opt in poses])
    return [puff(cell) if opt.get('puff') else cell for cell, (_, _, opt) in zip(cells, poses)]

FLUFF = lambda poses: [(k, q, {**opt, 'puff': True}) for k, q, opt in poses]
ANIMS |= {  # bulu mengembang setelah digoyang, dan mandi sesudahnya
    'mandi': ([P('mandi', k) for k in (0, 1, 0, 1, 2, 3)], 5),
    'mandi-kembang': (FLUFF([P('mandi', k) for k in (0, 1, 0, 1, 2, 3)]), 5),
    'gantung-kembang': (FLUFF(ANIMS['gantung'][0]), 9),
    'jatuh-kembang': (FLUFF(ANIMS['lompat'][0][3:]), 8),
    'jalan-kembang': (FLUFF(ANIMS['jalan'][0]), 9),
}

DUCK = [
    '....oooo..........',
    '...oHHYYo.........',
    '..oHYYYYYo........',
    '..oYWKYYYo........',
    '.OOYKKYYYo........',
    'OOOYYYYYYo.....oo.',
    '.OOYYYYYYo...ooYo.',
    '...oYYYYYooooYYYo.',
    '..oYYYYYYYYYYYYYo.',
    '.oYYYYYSSSSSYYYYo.',
    '.oYYYYYSYYYSSYYo..',
    '.oYYYYYYSSSSYYYo..',
    '..oSYYYYYYYYYSo...',
    '...ooSSSSSSSoo....',
    '.....ooooooo......',
]

def main():
    cols = max(len(v[0]) for v in ANIMS.values())
    sheet = np.full((CH * len(ANIMS), CW * cols), -1)
    meta = {}
    for r, (name, (poses, fps, *lift)) in enumerate(ANIMS.items()):
        for c, cell in enumerate(frames(poses)): sheet[r * CH:(r + 1) * CH, c * CW:(c + 1) * CW] = cell
        meta[name] = {'baris': r, 'frame': len(poses), 'fps': fps, **({'angkat': lift[0]} if lift else {})}
    solid = sheet >= 0
    ring = nd.binary_dilation(solid) & ~solid
    ring[::CH] = False  # tepi bawah kaki jangan bocor ke sel di bawahnya
    def save(cells, name):
        im = Image.fromarray(cells.astype('uint8'), 'P')
        im.putpalette([0, 0, 0] + [int(v) for v in PAL.ravel()] + list(RIM[:3]))
        im.save(OUT + name, transparency=0, optimize=True, bits=4)
    save(sheet + 1, 'teemo-terang.png')
    save(np.where(ring, len(PAL) + 1, sheet + 1), 'teemo-gelap.png')
    heart = np.array([[int(v, 16) for v in row] for row in ('0cc0cc0', 'cdccccc', 'cdccccc', 'ccccccc', '0ccccc0', '00ccc00', '000c000')])
    heart = np.where(heart == 12, 11, np.where(heart == 13, 9, 0))
    save(heart, 'hati.png')

    # Kejutan di mode gelap: hanya mata (setengah terbuka, tengah, kiri, kanan), lalu wajah utuh bertepi abu.
    face = pose(47, .3)
    ph, pw = face.shape
    mid = np.s_[round(ph * .6):round(ph * .85), round(pw * .4):round(pw * .6)]
    face[mid] = np.where(np.isin(face[mid], [4, 5]), 9, face[mid])  # hidung hitam
    eyes = [(e[1].start, e[1].stop, e[0].start, e[0].stop) for e in nd.find_objects(nd.label(nd.binary_closing(np.isin(face, [6, 7]), iterations=3))[0]) if e[1].stop - e[1].start > 6]
    assert len(eyes) == 2, eyes
    cells = []
    for dx, lid in ((0, .55), (0, 0), (-2.2, 0), (2.2, 0), (0, 0)):
        cell = np.full((ph + 2, pw + 2), -1)
        if len(cells) == 4: cell[1:-1, 1:-1] = face
        for x0, x1, y0, y1 in eyes: draw_eye(cell, (x0 + x1 + 1) / 2, (y0 + y1) / 2, (x1 - x0) / 2 + .6, (x1 - x0) / 2 + .6, dx, .58, lid)
        cells.append(cell)
    mark = nd.binary_dilation(cells[4] >= 0) & (cells[4] < 0)
    cells[4][mark] = len(PAL)
    save(np.hstack(cells) + 1, 'intip.png')

    def grid(rows, colors, name):
        rgba = np.zeros((len(rows), len(rows[0]), 4), 'uint8')
        for y, row in enumerate(rows):
            for x, ch in enumerate(row):
                if ch != '.': rgba[y, x] = [int(colors[ch][i:i + 2], 16) for i in (1, 3, 5)] + [255]
        Image.fromarray(rgba).save(OUT + name, optimize=True)
    grid(DUCK, {'Y': '#ffd23f', 'o': '#b87a06', 'S': '#f0ae12', 'O': '#ff8a2a', 'K': '#121212', 'W': '#ffffff', 'H': '#ffe88f'}, 'bebek.png')
    yy, xx = np.mgrid[:14, :108]
    d = (abs(xx - 53.5) / 54) ** 4 + ((yy - 6.5) / 7) ** 2
    pad = np.where(d > 1, '.', np.where(yy > 10, 'd', np.where(d > .84, 'e', 'm')))
    pad[((yy == 3) | (yy == 9)) & (xx % 4 < 2) & (abs(xx - 53.5) < 44)] = 's'
    pad[(yy == 1) & (d <= 1)] = 'h'
    grid([''.join(v) for v in pad], {'m': '#5253ad', 'e': '#45469b', 'd': '#34357d', 's': '#8d9fdc', 'h': '#8183d6'}, 'bantal.png')
    json.dump({'lebar': CW, 'tinggi': CH, 'kolom': cols, 'baris': len(ANIMS), 'intip': {'lebar': pw + 2, 'tinggi': ph + 2, 'frame': 5}, 'anim': meta}, open('src/assets/teemo.json', 'w'), indent=1)

main()
