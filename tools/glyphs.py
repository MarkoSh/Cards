"""Stylised pictures of cuneiform signs for Cards (glyphs/<style>-<hex codepoints>.webp), drawn in code from Noto Sans Cuneiform:
a height field (cushion-shaped tablet + noise + the sign cut or inlaid into it) lit from the upper left.
  c  clay tablet, sign pressed in      s  signs, words without a photo
  l  lapis lazuli, sign inlaid in gold  syllables
  n  red clay, sign pressed in         numbers
Which pictures are needed comes from the 'img' fields of data.js (tools/add_ancient.py writes them); existing files are kept.
Run: ~/.venv/bin/uv run --quiet --no-project --with pillow --with numpy --with scipy python tools/glyphs.py [--force] [sample]"""
import json, os, re, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import gaussian_filter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
FONT = '/usr/share/fonts/truetype/noto/NotoSansCuneiform-Regular.ttf'
S = 640
STYLES = {   # albedo of the tablet, ground behind it, light-up of the sign
    'c': dict(base=(206, 166, 114), ground=(26, 20, 16), inlay=None, groove=0.55, spec=0.0),
    'l': dict(base=(22, 42, 112), ground=(14, 16, 24), inlay=(222, 178, 70), groove=0.0, spec=0.55),
    'n': dict(base=(160, 82, 52), ground=(28, 18, 16), inlay=None, groove=0.6, spec=0.0),
}

def mask(glyphs):
    """the sign(s) as a float image 0..1, centred, as large as the tablet allows"""
    f0 = ImageFont.truetype(FONT, 400)
    probe = Image.new('L', (3200, 1200), 0)
    ImageDraw.Draw(probe).text((100, 100), glyphs, font=f0, fill=255)
    x0, y0, x1, y1 = probe.getbbox()
    k = min(S * (0.60 if len(glyphs) == 1 else 0.78) / (x1 - x0), S * 0.56 / (y1 - y0))
    f = ImageFont.truetype(FONT, max(10, int(400 * k)))
    im = Image.new('L', (S, S), 0)
    d = ImageDraw.Draw(im)
    bx = d.textbbox((0, 0), glyphs, font=f)
    d.text(((S - (bx[0] + bx[2])) / 2, (S - (bx[1] + bx[3])) / 2), glyphs, font=f, fill=255)
    return np.asarray(im, dtype=np.float32) / 255

def fbm(rng, sigmas, amps):
    return sum(gaussian_filter(rng.normal(size=(S, S)).astype(np.float32), s) * a * s for s, a in zip(sigmas, amps))

def render(style, glyphs, seed):
    st = STYLES[style]
    rng = np.random.default_rng(seed)
    y, x = (np.mgrid[0:S, 0:S].astype(np.float32) - S / 2) / (S / 2)
    r6 = (np.abs(x) ** 6 + np.abs(y) ** 6) / 0.90 ** 6                      # a square with round corners
    inside = np.clip((1 - r6) * 9, 0, 1)
    cushion = np.sqrt(np.clip(1 - r6, 0, 1))                                    # tablets are pillow-shaped
    m = mask(glyphs)
    cut = gaussian_filter(m, 2.6)                                               # soft walls of the wedges
    sharp = gaussian_filter(m, 0.9)
    noise = fbm(rng, (2, 6, 20, 60), (0.5, 0.5, 0.7, 1.0)) * 0.55
    H = cushion * 70 + noise
    H = H - cut * 13 if st['inlay'] is None else H + cut * 6
    gy, gx = np.gradient(gaussian_filter(H, 0.8))
    n = np.dstack([-gx, -gy, np.ones_like(gx)])
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    light = np.array([-0.55, -0.62, 0.56]); light /= np.linalg.norm(light)
    diffuse = np.clip(n @ light, 0, 1)
    half = light + np.array([0, 0, 1.0]); half /= np.linalg.norm(half)
    spec = np.clip(n @ half, 0, 1) ** 38 * st['spec']
    albedo = np.array(st['base'], dtype=np.float32)[None, None, :] * (1 + 0.5 * np.dstack([fbm(rng, (3, 12, 40), (0.25, 0.3, 0.3))] * 3) / 40)
    grain = rng.normal(size=(S, S, 1)).astype(np.float32) * 0.05
    albedo = albedo * (1 + grain)
    if st['inlay'] is not None:
        gold = np.array(st['inlay'], dtype=np.float32)[None, None, :] * (0.85 + 0.3 * diffuse[..., None])
        albedo = albedo * (1 - sharp[..., None]) + gold * sharp[..., None]
        flecks = (rng.random((S, S)) > 0.9985).astype(np.float32)               # pyrite flecks in the lapis
        albedo = albedo + gaussian_filter(flecks, 0.8)[..., None] * np.array([420, 330, 120], dtype=np.float32) * (1 - sharp[..., None])
        spec = spec * (0.35 + 1.8 * sharp)
    ao = 1 - st['groove'] * gaussian_filter(m, 7) * 0.9                         # the grooves are darker
    shade = (0.30 + 0.95 * diffuse) * ao
    rgb = albedo * shade[..., None] + spec[..., None] * 255
    rgb *= (1 - 0.30 * (x ** 2 + y ** 2) * 0.7)[..., None]                       # vignette
    ground = np.array(st['ground'], dtype=np.float32)[None, None, :] * (1 - 0.4 * (x ** 2 + y ** 2))[..., None]
    shadow = 1 - 0.65 * gaussian_filter(np.roll(inside, (10, 8), (0, 1)), 14)
    ground = ground * shadow[..., None]
    out = rgb * inside[..., None] + ground * (1 - inside[..., None])
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))

def needed():
    text = open(os.path.join(ROOT, 'data.js'), encoding='utf8').read()
    data = json.loads(text[text.index('=') + 1:].rstrip().rstrip(';'))
    return sorted({c['img'] for c in data if c.get('img')})

def main(force=False):
    os.makedirs(os.path.join(ROOT, 'glyphs'), exist_ok=True)
    todo = needed()
    for i, path in enumerate(todo, 1):
        out = os.path.join(ROOT, path)
        if os.path.exists(out) and not force:
            continue
        style, hexes = re.match(r'glyphs/(\w)-([0-9a-f-]+)\.webp', path).groups()
        glyphs = ''.join(chr(int(h, 16)) for h in hexes.split('-'))
        render(style, glyphs, int(hexes.split('-')[0], 16)).save(out, 'WEBP', quality=80, method=6)
        print(i, len(todo), path, os.path.getsize(out) // 1024, 'KB', flush=True)

if __name__ == '__main__':
    if 'sample' in sys.argv:
        os.makedirs('/tmp/claude-1000/s/993258700431/scratchpad', exist_ok=True)
        for st, g in (('c', '𒈗'), ('l', '𒁀'), ('n', '𒐏'), ('c', '𒄑𒌆𒉿')):
            render(st, g, 5).save(f'/tmp/claude-1000/s/993258700431/scratchpad/sample-{st}-{len(g)}.png')
    else:
        main('--force' in sys.argv)
