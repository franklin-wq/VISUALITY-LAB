import logging, asyncio, urllib.request, os, io, time, uuid, subprocess, shutil, threading, tempfile
from typing import Optional
from pathlib import Path
from typing import List
import cv2, numpy as np
from dotenv import load_dotenv
from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from PIL import Image, ImageEnhance, ImageFilter, ImageOps, ImageDraw, ImageFont

from vedit import build_video_args, build_overlay_args, build_loop_args, build_segments_args, probe_duration, probe_size, probe_fps, build_chroma_args
ENV_FILE = Path(__file__).parent / ".env"
load_dotenv(ENV_FILE)
import imgfx, genapi
import json, tokenapi
WORK = Path(__file__).parent / "work"; WORK.mkdir(exist_ok=True)
# Keep upload temp files on the project drive (not a full C: drive)
TMPD = WORK / "tmp"; TMPD.mkdir(exist_ok=True)
tempfile.tempdir = str(TMPD)
for _k in ("TMP", "TEMP", "TMPDIR"): os.environ[_k] = str(TMPD)
APP_TOKEN = os.getenv("APP_TOKEN", "")
SUPABASE_URL = os.getenv("SUPABASE_URL", "").rstrip("/")
SUPABASE_KEY = os.getenv("SUPABASE_PUBLISHABLE_KEY", "")
REQUIRE_LOGIN = os.getenv("REQUIRE_LOGIN", "0") == "1"
_tok_cache = {}

def _verify(token: str):
    """Returns the Supabase user id for a valid login token, else None."""
    now = time.time()
    hit = _tok_cache.get(token)
    if hit and hit[0] > now: return hit[1]
    try:
        req = urllib.request.Request(SUPABASE_URL + "/auth/v1/user", headers={"Authorization": "Bearer " + token, "apikey": SUPABASE_KEY})
        with urllib.request.urlopen(req, timeout=8) as r:
            uid = json.loads(r.read()).get("id") if r.status == 200 else None
    except Exception:
        uid = None
    if uid: _tok_cache[token] = (now + 60, uid)
    return uid
log = logging.getLogger("uvicorn.error")
app = FastAPI(title="Visuality Lab")
from starlette.exceptions import HTTPException as StarletteHTTPException
@app.exception_handler(StarletteHTTPException)
async def http_exc(request: Request, exc: StarletteHTTPException):
    detail = exc.detail
    if exc.status_code == 400 and "parsing the body" in str(detail):
        free = shutil.disk_usage(WORK).free // 2**20
        log.error("Upload parse failed. Free disk MB: %s, temp: %s", free, TMPD)
        detail = "The upload could not be processed. Please try a smaller file or try again later."
    return JSONResponse({"detail": detail}, status_code=exc.status_code, headers=getattr(exc, "headers", None))

app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

@app.middleware("http")
async def guard(request: Request, call_next):
    p = request.url.path
    request.state.uid = None; request.state.token = None
    if (APP_TOKEN or SUPABASE_URL) and p.startswith("/api/") and p not in ("/api/health", "/api/ads/callback") and request.method != "OPTIONS":
        ok = bool(APP_TOKEN) and not REQUIRE_LOGIN and request.headers.get("x-app-token") == APP_TOKEN
        auth = request.headers.get("authorization", "")
        if SUPABASE_URL and auth.lower().startswith("bearer "):
            uid = await asyncio.to_thread(_verify, auth[7:])
            if uid: request.state.uid = uid; request.state.token = auth[7:]; ok = True
        if not ok:
            return JSONResponse({"detail": "Please sign in to continue."}, status_code=401, headers={"Access-Control-Allow-Origin": "*"})
    return await call_next(request)

def _cleanup():
    while True:
        now = time.time()
        for f in list(WORK.glob("*")) + list(TMPD.glob("*")):
            try:
                if f.is_file() and f.name != "vl_font.ttf" and now - f.stat().st_mtime > 3600: f.unlink()
            except Exception: pass
        time.sleep(600)
threading.Thread(target=_cleanup, daemon=True).start()

def find_ffmpeg():
    exe = shutil.which("ffmpeg")
    if exe: return exe
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        return None
FFMPEG = find_ffmpeg()

def find_font():
    for f in ["C:/Windows/Fonts/arialbd.ttf", "C:/Windows/Fonts/arial.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
              "/Library/Fonts/Arial Bold.ttf", "/System/Library/Fonts/Supplemental/Arial Bold.ttf"]:
        if os.path.exists(f): return f
    return None
FONT = find_font()
FONT_REL = None
if FONT:
    try: shutil.copy(FONT, WORK / 'vl_font.ttf'); FONT_REL = 'vl_font.ttf'
    except Exception: FONT_REL = None

def uid(ext): return WORK / f"{uuid.uuid4().hex}.{ext}"
def url(p: Path): return f"/files/{p.name}"
async def save_upload(f: UploadFile, ext=None):
    ext = ext or (Path(f.filename or "x").suffix.lstrip(".") or "bin")
    p = uid(ext); p.write_bytes(await f.read()); return p
def ffmpeg(args):
    if not FFMPEG:
        log.error("FFmpeg not found. Install it (winget install Gyan.FFmpeg) or pip install imageio-ffmpeg")
        raise HTTPException(503, "Video tools are unavailable right now. Please try again later.")
    r = subprocess.run([FFMPEG, "-y", "-hide_banner", "-loglevel", "error", *args], capture_output=True, text=True, cwd=str(WORK))
    if r.returncode:
        log.error("FFmpeg error: %s", r.stderr[-1500:])
        raise HTTPException(500, "We couldn't process that file. Try different settings or another file.")
def has_audio(p: Path):
    r = subprocess.run([FFMPEG, "-hide_banner", "-i", str(p)], capture_output=True, text=True)
    return "Audio:" in r.stderr
def client():
    from google import genai
    key = os.getenv("GEMINI_API_KEY")
    if not key:
        log.error("GEMINI_API_KEY missing in backend/.env")
        raise HTTPException(503, "Creation is temporarily unavailable. Please try again later.")
    return genai.Client(api_key=key)

@app.get("/api/health")
def health(): return {"ok": True, "ffmpeg": FFMPEG is not None, "key": bool(os.getenv("GEMINI_API_KEY")), "images": bool(POLLINATIONS_KEY), "video_main": bool(FAL_KEY), "auth": bool(APP_TOKEN) or bool(SUPABASE_URL), "login": bool(SUPABASE_URL), "env_exists": ENV_FILE.exists(), "tokens": tokenapi.configured(), "token_gifts": bool(tokenapi.SECRET),
                      "free_mb": shutil.disk_usage(WORK).free // 2**20, "tmp": str(TMPD)}

@app.get("/files/{name}")
def get_file(name: str):
    p = WORK / Path(name).name
    if not p.exists(): raise HTTPException(404)
    return FileResponse(p)

# ---------- AI generation ----------
IMAGEN_MODELS = [os.getenv("IMAGEN_MODEL", "imagen-4.0-generate-001"), "imagen-4.0-fast-generate-001"]
# Only Fast-priced models that can make 4-second clips. Do NOT add Veo 3 (8 s only) or standard Veo 3.1 (much pricier) here.
VEO_MODELS = [os.getenv("VEO_MODEL", "veo-3.1-fast-generate-preview"), "veo-3.1-fast-generate-001"]

POLLINATIONS_KEY = os.getenv("POLLINATIONS_API_KEY", "")
POLLINATIONS_MODEL = os.getenv("POLLINATIONS_IMAGE_MODEL", "flux")
FAL_KEY = os.getenv("FAL_KEY", "")
WAN_RESOLUTION = os.getenv("WAN_RESOLUTION", "720p")
WAN_I2V_MODEL = os.getenv("WAN_I2V_MODEL", "wan/v2.6/image-to-video/flash")

def _gen_image_google(prompt: str, aspect: str, count: int):
    from google.genai import types
    c = client(); last = None
    for model in dict.fromkeys(IMAGEN_MODELS):
        try:
            r = c.models.generate_images(model=model, prompt=prompt,
                config=types.GenerateImagesConfig(number_of_images=max(1, min(count, 4)), aspect_ratio=aspect))
        except Exception as e:
            last = e; log.warning("Image model %s failed: %s", model, e); continue
        out = []
        for g in (r.generated_images or []):
            p = uid("png"); p.write_bytes(g.image.image_bytes); out.append(url(p))
        if out: return {"files": out, "model": model}
        raise HTTPException(400, "We couldn't create that image. Try describing it differently.")
    log.error("Image generation failed: %s", last)
    raise HTTPException(502, "We couldn't create that image right now. Please try again in a moment.")

def _gen_image(prompt: str, aspect: str, count: int):
    """Free images: Pollinations first, Google only as a backup if its key is set."""
    if POLLINATIONS_KEY:
        try:
            out = []
            for data, ctype in genapi.pollinations_images(prompt, aspect, max(1, min(count, 4)), POLLINATIONS_KEY, POLLINATIONS_MODEL):
                p = uid("jpg" if "jpeg" in ctype else "webp" if "webp" in ctype else "png"); p.write_bytes(data); out.append(url(p))
            return {"files": out, "model": "pollinations"}
        except Exception as e:
            log.warning("Pollinations image failed: %s", e)
    if os.getenv("GEMINI_API_KEY"): return _gen_image_google(prompt, aspect, count)
    log.error("No image provider worked (set POLLINATIONS_API_KEY in backend/.env)")
    raise HTTPException(502, "We couldn't create that image right now. Please try again in a moment.")

def _gen_video_veo(prompt: str, aspect: str, seconds: int, image: bytes = None, mime: str = "image/png"):
    from google.genai import types
    c = client(); last = None
    veo_secs = 4 if seconds <= 4 else 6 if seconds <= 6 else 8
    veo_aspect = aspect if aspect in ("16:9", "9:16") else "16:9"
    for model in dict.fromkeys(VEO_MODELS):
        try:
            kw = dict(model=model, prompt=prompt, config=types.GenerateVideosConfig(aspect_ratio=veo_aspect, duration_seconds=veo_secs))
            if image: kw["image"] = types.Image(image_bytes=image, mime_type=mime)
            op = c.models.generate_videos(**kw)
        except Exception as e:
            last = e; log.warning("Video model %s failed: %s", model, e); continue
        t0 = time.time()
        while not op.done:
            if time.time() - t0 > 900: raise HTTPException(504, "That video is taking too long. Please try again.")
            time.sleep(8); op = c.operations.get(op)
        if getattr(op, "error", None):
            log.error("Video generation error: %s", op.error)
            raise HTTPException(502, "We couldn't create that video. Try describing it differently.")
        if not op.response or not op.response.generated_videos:
            raise HTTPException(400, "We couldn't create that video. Try describing it differently.")
        v = op.response.generated_videos[0]
        c.files.download(file=v.video)
        p = uid("mp4"); v.video.save(str(p))
        return {"file": url(p), "model": "backup", "seconds": veo_secs}
    log.error("Video generation failed: %s", last)
    raise HTTPException(502, "We couldn't create that video right now. Please try again in a moment.")

def _gen_video(prompt: str, aspect: str, seconds: int = 5, image: bytes = None, mime: str = "image/png"):
    """Wan 2.6 first. If it is down or fails, the backup (Veo) makes a shorter clip and the price drops to match."""
    seconds = genapi.snap_seconds(seconds)
    if FAL_KEY:
        try:
            data = genapi.fal_video(prompt, seconds, aspect, FAL_KEY, image, WAN_RESOLUTION, WAN_I2V_MODEL)
            p = uid("mp4"); p.write_bytes(data)
            return {"file": url(p), "model": "main", "seconds": seconds}
        except genapi.UserError as e:
            raise HTTPException(400, str(e))
        except Exception as e:
            log.warning("Wan video failed, trying the backup: %s", e)
    if os.getenv("GEMINI_API_KEY"):
        out = _gen_video_veo(prompt, aspect, seconds, image, mime)
        out["_cost"] = tokenapi.video_cost(out["seconds"], backup=True)
        return out
    log.error("No video provider worked (set FAL_KEY in backend/.env)")
    raise HTTPException(502, "We couldn't create that video right now. Please try again in a moment.")

# ---------- Tokens (rules in tokenapi.py; balances live in Supabase) ----------
def need_user(request: Request):
    u = getattr(request.state, "uid", None); t = getattr(request.state, "token", None)
    if not (u and t): raise HTTPException(401, "Please sign in to continue.")
    return u, t

def api(fn, *args):
    try: return fn(*args)
    except tokenapi.ApiError as e: raise HTTPException(e.code, e.detail)

@app.get("/api/tokens")
def tokens_info(request: Request): return api(tokenapi.info, need_user(request)[1])

@app.post("/api/generate/image")
def gen_image(request: Request, prompt: str = Form(...), aspect: str = Form("1:1"), count: int = Form(1)):
    user_id, jwt = need_user(request); n = max(1, min(count, 4))
    return api(tokenapi.charged, user_id, jwt, tokenapi.IMAGE_COST * n, "image", lambda: _gen_image(prompt, aspect, n))

@app.post("/api/generate/video")
def gen_video(request: Request, prompt: str = Form(...), aspect: str = Form("16:9"), seconds: float = Form(5), image: Optional[UploadFile] = File(None)):
    user_id, jwt = need_user(request)
    secs = genapi.snap_seconds(seconds)
    pic = image.file.read() if (image is not None and image.filename) else None
    if pic and len(pic) > 15 * 1024 * 1024: raise HTTPException(400, "That picture is too large. Use one under 15 MB.")
    mime = (image.content_type if image is not None else None) or "image/png"
    return api(tokenapi.charged, user_id, jwt, tokenapi.video_cost(secs, pic=bool(pic)), "video", lambda: _gen_video(prompt, aspect, secs, pic, mime))

@app.get("/api/ads/callback")
def ad_callback(user_id: str = "", event: str = "", k: str = ""):
    return api(tokenapi.ad_callback, user_id, event, k)

@app.post("/api/ads/dev-reward")
def ad_dev(request: Request):
    user_id, jwt = need_user(request)
    return api(tokenapi.ad_dev, user_id, jwt)

@app.post("/api/tokens/purchase")
def tokens_purchase(request: Request, product_id: str = Form(...), purchase_token: str = Form(...)):
    user_id, jwt = need_user(request)
    return api(tokenapi.purchase, user_id, jwt, product_id, purchase_token)

# ---------- Image editing (Pillow + OpenCV) ----------
@app.post("/api/image/edit")
async def image_edit(file: UploadFile = File(...), auto: bool = Form(False), hue: float = Form(0), warmth: float = Form(0), tint: float = Form(0),
    vignette: float = Form(0), grain: float = Form(0), pixel: float = Form(0), faces: bool = Form(False),
    border: float = Form(0), border_color: str = Form("#ffffff"), radius: float = Form(0),
    sticker: Optional[UploadFile] = File(None), st_x: float = Form(0.05), st_y: float = Form(0.05), st_w: float = Form(0.3), st_op: float = Form(1), brightness: float = Form(1), contrast: float = Form(1),
    saturation: float = Form(1), sharpness: float = Form(1), rotate: int = Form(0), flip_h: bool = Form(False),
    flip_v: bool = Form(False), filter: str = Form("none"), blur: int = Form(0), width: int = Form(0),
    height: int = Form(0), crop: str = Form(""), text: str = Form(""), text_size: int = Form(48),
    text_color: str = Form("#ffffff"), text_x: int = Form(40), text_y: int = Form(40), fmt: str = Form("png")):
    img = ImageOps.exif_transpose(Image.open(io.BytesIO(await file.read()))).convert("RGB")
    if crop:
        try:
            x, y, cw, ch = [int(float(v)) for v in crop.split(",")]; img = img.crop((x, y, x + cw, y + ch))
        except Exception: raise HTTPException(400, "crop must be x,y,w,h")
    if rotate: img = img.rotate(-rotate, expand=True)
    if flip_h: img = ImageOps.mirror(img)
    if flip_v: img = ImageOps.flip(img)
    if auto: img = imgfx.auto_fix(img)
    img = ImageEnhance.Brightness(img).enhance(brightness)
    img = ImageEnhance.Contrast(img).enhance(contrast)
    img = ImageEnhance.Color(img).enhance(saturation)
    img = ImageEnhance.Sharpness(img).enhance(sharpness)
    if filter in ("grayscale", "sepia", "invert", "edges", "cartoon", "denoise", "emboss"):
        a = cv2.cvtColor(np.array(img), cv2.COLOR_RGB2BGR)
        if filter == "grayscale": a = cv2.cvtColor(cv2.cvtColor(a, cv2.COLOR_BGR2GRAY), cv2.COLOR_GRAY2BGR)
        elif filter == "sepia":
            k = np.array([[0.131,0.534,0.272],[0.168,0.686,0.349],[0.189,0.769,0.393]], dtype=np.float32)
            a = np.clip(cv2.transform(a, k), 0, 255).astype(np.uint8)
        elif filter == "invert": a = 255 - a
        elif filter == "edges": a = cv2.cvtColor(cv2.Canny(a, 100, 200), cv2.COLOR_GRAY2BGR)
        elif filter == "denoise": a = cv2.fastNlMeansDenoisingColored(a, None, 8, 8, 7, 21)
        elif filter == "emboss":
            k = np.array([[-2,-1,0],[-1,1,1],[0,1,2]], dtype=np.float32)
            a = np.clip(cv2.filter2D(a, -1, k).astype(np.int16) + 128, 0, 255).astype(np.uint8)
        elif filter == "cartoon":
            g = cv2.medianBlur(cv2.cvtColor(a, cv2.COLOR_BGR2GRAY), 7)
            e = cv2.adaptiveThreshold(g, 255, cv2.ADAPTIVE_THRESH_MEAN_C, cv2.THRESH_BINARY, 9, 9)
            a = cv2.bitwise_and(cv2.bilateralFilter(a, 9, 250, 250), cv2.cvtColor(e, cv2.COLOR_GRAY2BGR))
        img = Image.fromarray(cv2.cvtColor(a, cv2.COLOR_BGR2RGB))
    if blur > 0: img = img.filter(ImageFilter.GaussianBlur(blur))
    if warmth or tint or hue: img = imgfx.tone(img, warmth, tint, hue)
    if vignette > 0: img = imgfx.vignette(img, vignette)
    if grain > 0: img = imgfx.grain(img, grain)
    if faces: img, _ = imgfx.blur_faces(img)
    if pixel > 0: img = imgfx.pixelate(img, pixel)
    if width or height:
        w0, h0 = img.size; width = width or int(w0 * height / h0); height = height or int(h0 * width / w0)
        img = img.resize((max(1, width), max(1, height)), Image.LANCZOS)
    if sticker is not None and sticker.filename:
        try: img = imgfx.add_sticker(img, await sticker.read(), st_x, st_y, st_w, st_op)
        except Exception: raise HTTPException(400, "That sticker picture could not be read.")
    if text:
        d = ImageDraw.Draw(img)
        try: f = ImageFont.truetype(FONT, text_size) if FONT else ImageFont.load_default(size=text_size)
        except Exception: f = ImageFont.load_default()
        d.text((text_x, text_y), text, fill=text_color, font=f, stroke_width=2, stroke_fill="black")
    if border > 0 or radius > 0: img = imgfx.border_and_corners(img, border, border_color, radius)
    fmt = fmt.lower() if fmt.lower() in ("png", "jpg", "jpeg", "webp") else "png"
    if fmt in ("jpg", "jpeg") and img.mode == "RGBA":
        bg = Image.new("RGB", img.size, (255, 255, 255)); bg.paste(img, mask=img.getchannel("A")); img = bg
    p = uid(fmt); img.save(p, quality=92); return {"file": url(p), "size": img.size}

@app.post("/api/image/remove-bg-simple")
async def grabcut(file: UploadFile = File(...)):
    im = Image.open(io.BytesIO(await file.read())).convert("RGB"); im.thumbnail((1400, 1400))
    a = cv2.cvtColor(np.array(im), cv2.COLOR_RGB2BGR)
    h, w = a.shape[:2]; mask = np.zeros((h, w), np.uint8); bg = np.zeros((1, 65)); fg = np.zeros((1, 65))
    cv2.grabCut(a, mask, (int(w*.05), int(h*.05), int(w*.9), int(h*.9)), bg, fg, 5, cv2.GC_INIT_WITH_RECT)
    m = np.where((mask == 2) | (mask == 0), 0, 255).astype(np.uint8)
    rgba = cv2.cvtColor(a, cv2.COLOR_BGR2RGBA); rgba[:, :, 3] = m
    p = uid("png"); Image.fromarray(rgba).save(p); return {"file": url(p)}

# ---------- Video editing (FFmpeg) ----------
@app.post("/api/video/edit")
async def video_edit(file: UploadFile = File(...), start: float = Form(0), end: float = Form(0),
    speed: float = Form(1), mute: bool = Form(False), volume: float = Form(1), filter: str = Form("none"), text: str = Form(""),
    scale_height: int = Form(0), rotate: int = Form(0), flip_h: bool = Form(False), flip_v: bool = Form(False),
    brightness: float = Form(0), contrast: float = Form(1), saturation: float = Form(1), fade: bool = Form(False),
    crop_l: float = Form(0), crop_t: float = Form(0), crop_r: float = Form(0), crop_b: float = Form(0),
    reverse: bool = Form(False), loops: int = Form(1), sharpen: float = Form(0), denoise: float = Form(0),
    warmth: float = Form(0), tint: float = Form(0), canvas: str = Form(""), zoom: str = Form(""),
    normalize: bool = Form(False), denoise_audio: bool = Form(False), bass: float = Form(0),
    tsize: float = Form(7), tcol: str = Form("#ffffff"), tpos: str = Form("bottom"), tbox: bool = Form(False),
    overlay: Optional[UploadFile] = File(None), ov_x: float = Form(0.55), ov_y: float = Form(0.05), ov_w: float = Form(0.4),
    ov_cl: float = Form(0), ov_ct: float = Form(0), ov_cr: float = Form(0), ov_cb: float = Form(0), ov_vol: float = Form(1),
    ov_mute: bool = Form(False), ov_start: float = Form(0), ov_loop: bool = Form(False), ov_border: bool = Form(False),
    segments: str = Form("")):
    if not FFMPEG: raise HTTPException(503, "Video tools are unavailable right now. Please try again later.")
    src = await save_upload(file, "mp4"); out = uid("mp4")
    dur = probe_duration(FFMPEG, src)
    if segments.strip():
        try: parts = json.loads(segments)
        except Exception: raise HTTPException(400, "The cut list could not be read.")
        lo, hi = max(0.0, start), (end if end > start else dur)
        clean = []
        for s in (parts if isinstance(parts, list) else [])[:40]:
            try: a, b = max(lo, float(s["a"])), min(hi, float(s["b"]))
            except Exception: continue
            if b - a > 0.04:
                if s.get("rev") and b - a > 60: raise HTTPException(400, "Reverse works on parts up to 60 seconds.")
                clean.append({**s, "a": a, "b": b})
        if not clean: raise HTTPException(400, "Nothing is left of the video after the cuts.")
        joined = uid("mp4")
        ffmpeg(build_segments_args(src, joined, clean, has_audio(src), probe_fps(FFMPEG, src)))
        src, start, end = joined, 0.0, 0.0
        dur = probe_duration(FFMPEG, src)
    seg = (end - start) if end > start else max(dur - start, 0)
    if reverse and seg > 60: raise HTTPException(400, "Reverse works on clips up to 60 seconds. Trim the clip first.")
    loops = max(1, min(int(loops), 5))
    if seg and (seg / (speed or 1)) * loops > 600: raise HTTPException(400, "The result would be longer than 10 minutes. Trim the clip or repeat fewer times.")
    tf = None
    if text.strip():
        tfp = uid("txt"); tfp.write_text(text, encoding="utf-8"); tf = tfp.name
    params = dict(start=start, end=end, speed=speed, mute=mute, volume=volume, filter=filter, scale_height=scale_height, rotate=rotate,
                  flip_h=flip_h, flip_v=flip_v, brightness=brightness, contrast=contrast, saturation=saturation, fade=fade,
                  crop=(crop_l, crop_t, crop_r, crop_b), reverse=reverse, sharpen=sharpen, denoise=denoise, warmth=warmth, tint=tint,
                  canvas=canvas, zoom=zoom, normalize=normalize, denoise_audio=denoise_audio, bass=bass,
                  tsize=tsize, tcol=tcol, tpos=tpos, tbox=tbox)
    args = build_video_args(src, out, params, has_audio(src), dur, FONT_REL, tf, probe_size(FFMPEG, src), probe_fps(FFMPEG, src))
    ffmpeg(args)
    if overlay is not None and overlay.filename:
        ov = await save_upload(overlay, "mp4"); out2 = uid("mp4"); W, H = probe_size(FFMPEG, out)
        ovp = dict(x=ov_x, y=ov_y, w=ov_w, crop=(ov_cl, ov_ct, ov_cr, ov_cb), vol=ov_vol, mute=ov_mute, start=ov_start, loop=ov_loop, border=ov_border)
        ffmpeg(build_overlay_args(out, ov, out2, W, H, probe_duration(FFMPEG, out), ovp, has_audio(out), has_audio(ov)))
        out = out2
    if loops > 1:
        out3 = uid("mp4"); ffmpeg(build_loop_args(out, out3, loops)); out = out3
    return {"file": url(out)}

@app.post("/api/video/merge")
async def video_merge(files: List[UploadFile] = File(...)):
    if len(files) < 2: raise HTTPException(400, "Upload at least 2 clips")
    paths = []
    for f in files:
        p = await save_upload(f, "mp4")
        if not has_audio(p):
            q = uid("mp4")
            ffmpeg(["-i", str(p), "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo", "-shortest", "-c:v", "copy", "-c:a", "aac", str(q)]); p = q
        paths.append(p)
    n = len(paths); inputs = []; parts = ""
    for i, p in enumerate(paths):
        inputs += ["-i", str(p)]
        parts += (f"[{i}:v]scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=30[v{i}];"
                  f"[{i}:a]aresample=44100,aformat=channel_layouts=stereo[a{i}];")
    fc = parts + "".join(f"[v{i}][a{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=1[v][a]"
    out = uid("mp4")
    ffmpeg([*inputs, "-filter_complex", fc, "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-c:a", "aac", str(out)])
    return {"file": url(out)}

@app.post("/api/video/remove-bg")
async def video_remove_bg(file: UploadFile = File(...), key: str = Form("#00ff00"), similarity: float = Form(0.2),
    blend: float = Form(0.1), bg_color: str = Form("#0a1170"), bg_image: Optional[UploadFile] = File(None)):
    if not FFMPEG: raise HTTPException(503, "Video tools are unavailable right now. Please try again later.")
    src = await save_upload(file, "mp4"); out = uid("mp4")
    bp = await save_upload(bg_image, "png") if (bg_image is not None and bg_image.filename) else None
    w, h = probe_size(FFMPEG, src)
    ffmpeg(build_chroma_args(src, out, w, h, key, similarity, blend, bg_color, bp, has_audio(src)))
    return {"file": url(out)}

@app.post("/api/video/extract-audio")
async def extract_audio(file: UploadFile = File(...)):
    src = await save_upload(file, "mp4"); out = uid("mp3")
    ffmpeg(["-i", str(src), "-vn", "-acodec", "libmp3lame", "-q:a", "2", str(out)]); return {"file": url(out)}

@app.post("/api/video/add-audio")
async def add_audio(video: UploadFile = File(...), audio: UploadFile = File(...)):
    v = await save_upload(video, "mp4"); a = await save_upload(audio, "mp3"); out = uid("mp4")
    ffmpeg(["-i", str(v), "-i", str(a), "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-shortest", str(out)])
    return {"file": url(out)}

@app.post("/api/video/gif")
async def to_gif(file: UploadFile = File(...), start: float = Form(0), duration: float = Form(4)):
    src = await save_upload(file, "mp4"); out = uid("gif")
    ffmpeg(["-ss", str(start), "-t", str(duration), "-i", str(src), "-vf", "fps=12,scale=480:-1:flags=lanczos", str(out)])
    return {"file": url(out)}

@app.post("/api/video/frame")
async def frame(file: UploadFile = File(...), at: float = Form(0)):
    src = await save_upload(file, "mp4"); out = uid("png")
    ffmpeg(["-ss", str(at), "-i", str(src), "-frames:v", "1", str(out)]); return {"file": url(out)}

app.mount("/", StaticFiles(directory=Path(__file__).parent.parent / "frontend", html=True), name="web")
