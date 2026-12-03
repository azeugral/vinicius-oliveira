"""Imagens do site do Vinicius Oliveira a partir de _ref/ig (python site/tools/prep.py [chaves])."""
import glob, json, os, subprocess, sys
from PIL import Image, ImageOps
sys.stdout.reconfigure(encoding='utf-8')
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
REF = os.path.join(RAIZ, "_ref"); SITE = os.path.join(RAIZ, "site"); sys.path.insert(0, REF)
from obras import OBRAS, HERO, FLASH
ESR = os.path.expanduser("~/Documents/L R G Z/Ferramentas/ferramentas/realesrgan")
UP = os.path.join(REF, "tmp", "up"); os.makedirs(UP, exist_ok=True)
# ajustes: (centro x, centro y, escala da largura útil) em fração da imagem
AJ = {}
EXTRA = {"sobre": ("001_5", .5, .35, 1.0, 1.25), "estudio": ("103_1", .5, .5, 1.0, 1.25), "premiada": ("145_1", .5, .5, 1.0, 1.25)}
def out(p):
    p = os.path.join(SITE, p); os.makedirs(os.path.dirname(p), exist_ok=True); return p
def arquivo(k):
    n, _, s = k.partition("_")
    g = sorted(glob.glob(os.path.join(REF, "ig", f"{n}_*_{s}*.jpg" if s else f"{n}_*.jpg")))
    return g[0]
def fonte(k):
    src = arquivo(k); im = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
    if im.width >= 1100: return im
    o = os.path.join(UP, k + ".png")
    if not os.path.exists(o):
        subprocess.run([os.path.join(ESR, "realesrgan-ncnn-vulkan.exe"), "-i", src, "-o", o, "-n", "realesrgan-x4plus", "-m", os.path.join(ESR, "models")], capture_output=True)
    up = Image.open(o).convert("RGB")
    return up.resize((1440, round(up.height * 1440 / up.width)), Image.LANCZOS)
def corta_preto(im):
    # tira faixas pretas de capa de reel
    import numpy as np
    a = np.asarray(im.convert("L")); linhas = np.where(a.mean(1) > 18)[0]
    return im.crop((0, int(linhas[0]), im.width, int(linhas[-1]) + 1)) if len(linhas) else im
def recorta(k, r=1.25, aj=None):
    im = corta_preto(fonte(k)); W, H = im.size
    cx, cy, s = aj or AJ.get(k, (.5, .5, 1.0))
    w = min(W, H / r) * s; h = w * r
    x0 = min(max(cx * W - w / 2, 0), W - w); y0 = min(max(cy * H - h / 2, 0), H - h)
    return im.crop((round(x0), round(y0), round(x0 + w), round(y0 + h)))
def salva(im, path, w, q=82):
    if im.width != w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(path, "WEBP", quality=q, method=6)
def nome(k): return "p" + k.replace("_", "s")
if __name__ == "__main__":
    so = sys.argv[1:]; dados = []
    for k, f, t in OBRAS:
        if not so or k in so:
            im = recorta(k); salva(im, out(f"img/p/{nome(k)}.webp"), 720, 80); salva(im, out(f"img/g/{nome(k)}.webp"), min(im.width, 1200), 84)
        dados.append({"c": nome(k), "f": f, "t": t})
    for k in HERO:
        if not so or k in so: im = recorta(k); salva(im, out(f"img/h/{nome(k)}.webp"), min(1200, im.width), 84)
    for k, t, d in FLASH:
        if not so or k in so: im = recorta(k, 16 / 9); salva(im, out(f"img/f/{nome(k)}.webp"), 720, 82); salva(im, out(f"img/fg/{nome(k)}.webp"), min(im.width, 1080), 84)
    for n, (k, cx, cy, s, r) in EXTRA.items():
        if not so or n in so: im = recorta(k, r, (cx, cy, s)); salva(im, out(f"img/x/{n}.webp"), min(im.width, 960), 84)
    with open(out("js/obras.js"), "w", encoding="utf8") as fh:
        fh.write("window.OBRAS=" + json.dumps(dados, ensure_ascii=False) + ";\nwindow.FLASH=" + json.dumps([{"c": nome(k), "t": t, "d": d} for k, t, d in FLASH], ensure_ascii=False) + ";\n")
    print("ok", len(dados))
