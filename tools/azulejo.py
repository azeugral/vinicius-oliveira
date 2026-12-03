"""Hero do Vinicius: parede de azulejo (padrão desenhado aqui) + versão em cobalto de cada peça do hero.
python tools/azulejo.py  ->  img/az/parede.webp, img/az/<peça>.webp"""
import math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps
sys.stdout.reconfigure(encoding="utf-8")
SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(SITE, "img", "az"); os.makedirs(OUT, exist_ok=True)
VIDRO = (236, 237, 230); COB = (24, 58, 132); CLARO = (112, 152, 206)
HERO = ["p001s8", "p158s13", "p240s1", "p225s1", "p049s1", "p158s9", "p229s1", "p057s1"]

def ruido(w, h, amp, seed, blur=1.2):
    r = np.random.default_rng(seed).normal(0, 1, (h, w)).astype(np.float32)
    im = Image.fromarray(np.uint8(np.clip(128 + r * 40, 0, 255))).filter(ImageFilter.GaussianBlur(blur))
    return (np.asarray(im, np.float32) - 128) / 40 * amp

def petala(cx, cy, ang, comp, larg, n=40):
    """lente: dois arcos do centro para fora, na direção ang"""
    pts = []
    for i in range(n + 1):
        t = i / n; x = t * comp; y = math.sin(math.pi * t) * larg * (1 - .35 * t)
        pts.append((x, y))
    pts += [(x, -y) for x, y in reversed(pts)]
    c, s = math.cos(ang), math.sin(ang)
    return [(cx + x * c - y * s, cy + x * s + y * c) for x, y in pts]

def roseta(d, cx, cy, R, k, rot=0):
    for i in range(8):
        a = rot + i * math.pi / 4
        d.polygon(petala(cx, cy, a, R, R * .26), fill=CLARO, outline=COB, width=k)
    for i in range(4):
        a = rot + i * math.pi / 2 + math.pi / 4
        d.polygon(petala(cx, cy, a, R * .62, R * .2), fill=COB)
    d.ellipse([cx - R * .2, cy - R * .2, cx + R * .2, cy + R * .2], fill=VIDRO, outline=COB, width=k)
    d.ellipse([cx - R * .09, cy - R * .09, cx + R * .09, cy + R * .09], fill=COB)

def parede(S=2048, fim=512):
    im = Image.new("RGB", (S, S), VIDRO); d = ImageDraw.Draw(im); k = max(3, S // 300)
    m = S / 2
    # aro central e cruz de folhas
    d.ellipse([m - S * .36, m - S * .36, m + S * .36, m + S * .36], outline=COB, width=k * 2)
    d.ellipse([m - S * .33, m - S * .33, m + S * .33, m + S * .33], outline=CLARO, width=k)
    for i in range(4):
        a = i * math.pi / 2
        d.polygon(petala(m, m, a, S * .46, S * .085), fill=CLARO, outline=COB, width=k)
        d.polygon(petala(m, m, a, S * .3, S * .035), fill=COB)
    for i in range(4):
        a = i * math.pi / 2 + math.pi / 4
        d.polygon(petala(m, m, a, S * .3, S * .06), fill=VIDRO, outline=COB, width=k)
    roseta(d, m, m, S * .13, k)
    # quartos de roseta nos cantos (formam rosetas inteiras ao repetir)
    for cx, cy in ((0, 0), (S, 0), (0, S), (S, S)):
        d.ellipse([cx - S * .2, cy - S * .2, cx + S * .2, cy + S * .2], fill=VIDRO, outline=COB, width=k * 2)
        roseta(d, cx, cy, S * .17, k, math.pi / 8)
    # meias flores no meio das bordas
    for cx, cy in ((m, 0), (m, S), (0, m), (S, m)):
        d.ellipse([cx - S * .075, cy - S * .075, cx + S * .075, cy + S * .075], fill=COB)
        d.ellipse([cx - S * .04, cy - S * .04, cx + S * .04, cy + S * .04], fill=VIDRO)
    a = np.asarray(im, np.float32)
    a += ruido(S, S, 5, 3, 2.5)[..., None]  # pincel / esmalte irregular
    im = Image.fromarray(np.uint8(np.clip(a, 0, 255))).filter(ImageFilter.GaussianBlur(S / 900))
    im = im.resize((fim, fim), Image.LANCZOS)
    im.save(os.path.join(OUT, "parede.webp"), "WEBP", quality=88)
    im.resize((fim // 4, fim // 4), Image.LANCZOS).save(os.path.join(OUT, "cercadura.webp"), "WEBP", quality=88)

def cobalto(nome, w=800):
    src = Image.open(os.path.join(SITE, "img", "h", nome + ".webp")).convert("L")
    src = src.resize((w, round(src.height * w / src.width)), Image.LANCZOS)
    src = ImageOps.autocontrast(src, cutoff=1.5).filter(ImageFilter.MedianFilter(3))
    t = np.asarray(src, np.float32) / 255
    t = np.clip((t - .08) / .84, 0, 1) ** .62  # fundo vira aguada clara, traço fica cobalto
    escuro, meio, claro = np.array((14, 34, 86.)), np.array((50, 94, 170.)), np.array(VIDRO, float)
    a = np.where(t[..., None] < .5, escuro + (meio - escuro) * (t[..., None] / .5), meio + (claro - meio) * ((t[..., None] - .5) / .5))
    a += ruido(a.shape[1], a.shape[0], 4, hash(nome) % 999, 1.6)[..., None]
    Image.fromarray(np.uint8(np.clip(a, 0, 255))).save(os.path.join(OUT, nome + ".webp"), "WEBP", quality=84)

if __name__ == "__main__":
    parede()
    for n in HERO: cobalto(n)
    print("ok", len(HERO))
