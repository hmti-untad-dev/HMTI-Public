"""
Membuat foto dither untuk banner pratinjau tautan (src/lib/og-card.tsx), meniru kolase hero (PhotoCollage.tsx):
Bayer 4x4 di kisi 112 px, titik biru --link di atas --bg-alt tema gelap, lalu diperbesar tajam ke 224 px.
Jalankan ulang bila foto hero diganti:  python3 scripts/gen-og-photos.py
"""
from pathlib import Path
from PIL import Image

SRC = ['ifest-day-2026-14', 'foto-bersama-lapangan-1', 'dies-12-foto-bersama', 'ifest-day-2026-06', 'belajar-di-kelas-1', 'ifest-day-2026-17']
RES, OUT = 112, 224
FG, BG = (0xB4, 0xD6, 0xFE), (0x18, 0x18, 0x18)
BAYER = [(v + 0.5) / 16 for v in [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]]
root = Path(__file__).resolve().parent.parent
dest = root / 'src/assets/og'
dest.mkdir(parents=True, exist_ok=True)
for n, name in enumerate(SRC, 1):
    im = Image.open(root / 'media' / f'{name}-400x400.webp').convert('L').resize((RES, RES), Image.LANCZOS)
    out = Image.new('RGB', (RES, RES))
    px, po = im.load(), out.load()
    for y in range(RES):
        for x in range(RES):
            lum = min(1, max(0, (px[x, y] / 255 - 0.5) * 1.35 + 0.5))
            po[x, y] = FG if lum > BAYER[(y % 4) * 4 + (x % 4)] else BG
    out.resize((OUT, OUT), Image.NEAREST).save(dest / f'foto-{n}.png', optimize=True)
    print(f'foto-{n}.png  <- {name}')
