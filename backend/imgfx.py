"""Photo effects (Pillow + OpenCV). Pure functions so they can be tested without the web server."""
import io, re
import numpy as np
from PIL import Image, ImageOps, ImageEnhance, ImageFilter, ImageDraw, ImageFont

def _rgb(c, default=(255, 255, 255)):
    c = (c or "").lstrip("#")
    return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4)) if re.fullmatch(r"[0-9a-fA-F]{6}", c) else default

def auto_fix(img):
    """Auto contrast, a touch of local contrast and colour."""
    img = ImageOps.autocontrast(img, cutoff=1)
    eq = ImageOps.equalize(img)
    img = Image.blend(img, eq, 0.35)
    return ImageEnhance.Color(img).enhance(1.08)

def tone(img, warmth=0.0, tint=0.0, hue=0.0):
    a = np.array(img).astype(np.float32)
    w, t = max(-1, min(1, warmth)), max(-1, min(1, tint))
    a[:, :, 0] *= 1 + 0.22 * w; a[:, :, 2] *= 1 - 0.22 * w      # warm = more red, less blue
    a[:, :, 1] *= 1 - 0.18 * t                                   # tint + = magenta, - = green
    img = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    if hue:
        h, s_, v = img.convert("HSV").split()
        h = h.point(lambda p: (p + int(round(hue / 360 * 256))) % 256)
        img = Image.merge("HSV", (h, s_, v)).convert("RGB")
    return img

def vignette(img, strength):
    s = max(0.0, min(1.0, strength)); w, h = img.size
    y, x = np.ogrid[:h, :w]
    d = np.sqrt(((x - w / 2) / (w / 2)) ** 2 + ((y - h / 2) / (h / 2)) ** 2) / np.sqrt(2)
    f = 1 - s * np.clip((d - 0.35) / 0.65, 0, 1) ** 1.6
    return Image.fromarray(np.clip(np.array(img).astype(np.float32) * f[:, :, None], 0, 255).astype(np.uint8))

def grain(img, amount):
    amt = max(0.0, min(1.0, amount)); rng = np.random.default_rng(7)
    n = rng.normal(0, 38 * amt, img.size[::-1])[:, :, None]
    return Image.fromarray(np.clip(np.array(img).astype(np.float32) + n, 0, 255).astype(np.uint8))

def pixelate(img, pct):
    p = max(0.0, min(40.0, pct))
    if p < 0.5: return img
    w, h = img.size; block = max(2, int(w * p / 100))
    return img.resize((max(1, w // block), max(1, h // block)), Image.BILINEAR).resize((w, h), Image.NEAREST)

def blur_faces(img):
    """Blurs every face it can find. Returns (image, number of faces)."""
    try:
        import cv2
        cas = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
        if cas.empty(): return img, 0
        a = np.array(img); g = cv2.equalizeHist(cv2.cvtColor(a, cv2.COLOR_RGB2GRAY))
        faces = cas.detectMultiScale(g, scaleFactor=1.1, minNeighbors=5, minSize=(max(24, img.size[0] // 30),) * 2)
        for (x, y, w, h) in faces:
            px, py = int(w * .15), int(h * .15)
            x0, y0, x1, y1 = max(0, x - px), max(0, y - py), min(a.shape[1], x + w + px), min(a.shape[0], y + h + py)
            k = (max(w, h) // 2) * 2 + 1
            roi = cv2.GaussianBlur(a[y0:y1, x0:x1], (k, k), 0)
            m = np.zeros(roi.shape[:2], np.uint8); cv2.ellipse(m, ((x1 - x0) // 2, (y1 - y0) // 2), ((x1 - x0) // 2, (y1 - y0) // 2), 0, 0, 360, 255, -1)
            m = cv2.GaussianBlur(m, (0, 0), 3)[:, :, None] / 255.0
            a[y0:y1, x0:x1] = (roi * m + a[y0:y1, x0:x1] * (1 - m)).astype(np.uint8)
        return Image.fromarray(a), len(faces)
    except Exception:
        return img, 0

def add_sticker(img, data, x, y, w, opacity):
    st = Image.open(io.BytesIO(data)).convert("RGBA")
    sw = max(8, int(img.size[0] * max(0.03, min(1.0, w)))); sh = max(8, int(st.size[1] * sw / st.size[0]))
    st = st.resize((sw, sh), Image.LANCZOS)
    if opacity < 1: st.putalpha(st.getchannel("A").point(lambda v: int(v * max(0.0, min(1.0, opacity)))))
    px = int(max(0.0, min(1.0, x)) * img.size[0]); py = int(max(0.0, min(1.0, y)) * img.size[1])
    px = min(px, img.size[0] - sw) if sw < img.size[0] else 0; py = min(py, img.size[1] - sh) if sh < img.size[1] else 0
    base = img.convert("RGBA"); base.alpha_composite(st, (max(0, px), max(0, py)))
    return base.convert("RGB")

def border_and_corners(img, border_pct, color, radius_pct):
    """Adds a coloured frame, then rounds the corners (corners become transparent: use PNG/WEBP)."""
    if border_pct > 0:
        bw = max(1, int(min(img.size) * min(border_pct, 20) / 100))
        img = ImageOps.expand(img.convert("RGB"), border=bw, fill=_rgb(color))
    if radius_pct > 0:
        r = int(min(img.size) * min(radius_pct, 50) / 100)
        mask = Image.new("L", img.size, 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, img.size[0] - 1, img.size[1] - 1), radius=r, fill=255)
        img = img.convert("RGBA"); img.putalpha(mask)
    return img
