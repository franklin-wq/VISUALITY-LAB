"""Image + video generation providers (plain Python, no web framework):
 - Images: Pollinations (free to your users).
 - Videos: fal.ai Wan 2.6 (text-to-video and image-to-video). main.py falls back to Veo if this fails."""
import io, json, time, base64, logging, urllib.request, urllib.error, urllib.parse
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

log = logging.getLogger("uvicorn.error")

class UserError(Exception):
    """Something the user can fix (blocked prompt, bad picture). Never retried on another provider."""

WAN_SECONDS = (5, 10, 15)
IMG_DIMS = {"1:1": (1024, 1024), "16:9": (1024, 576), "9:16": (576, 1024), "4:3": (1024, 768), "3:4": (768, 1024)}
WAN_ASPECTS = ("16:9", "9:16", "1:1", "4:3", "3:4")

def snap_seconds(x):
    """Wan makes 5, 10 or 15 second videos. Round whatever the user typed up to the next one."""
    try: x = float(x)
    except Exception: x = 5
    for s in WAN_SECONDS:
        if x <= s: return s
    return WAN_SECONDS[-1]

def _http(url, data=None, headers=None, method=None, timeout=60):
    req = urllib.request.Request(url, data=data, headers=headers or {}, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, r.headers.get("Content-Type", ""), r.read()
    except urllib.error.HTTPError as e:
        return e.code, e.headers.get("Content-Type", "") if e.headers else "", e.read()

# ---------------- Pollinations (images) ----------------
def pollinations_image(prompt, aspect, key, model="flux", seed=None, base="https://gen.pollinations.ai"):
    w, h = IMG_DIMS.get(aspect, IMG_DIMS["1:1"])
    q = {"model": model, "width": w, "height": h}
    if seed is not None: q["seed"] = seed
    url = f"{base}/image/{urllib.parse.quote(prompt[:1200], safe='')}?{urllib.parse.urlencode(q)}"
    last = None
    for attempt in range(2):
        code, ctype, body = _http(url, headers={"Authorization": "Bearer " + key}, timeout=120)
        if code == 200 and ctype.startswith("image/") and len(body) > 1000: return body, ctype
        last = f"{code} {ctype} {body[:200]!r}"
        if code in (400, 401, 402, 403): break
        time.sleep(2)
    raise RuntimeError("Pollinations failed: " + str(last))

def pollinations_images(prompt, aspect, n, key, model="flux"):
    base_seed = int(time.time()) % 100000
    with ThreadPoolExecutor(max_workers=min(4, n)) as ex:
        futs = [ex.submit(pollinations_image, prompt, aspect, key, model, base_seed + i) for i in range(n)]
        return [f.result() for f in futs]

# ---------------- fal.ai Wan 2.6 (videos) ----------------
def _prep_image(data):
    """Wan needs the first-frame picture between about 400 and 1900 px per side."""
    im = Image.open(io.BytesIO(data)); im = im.convert("RGB")
    w, h = im.size; s = 1.0
    if min(w, h) < 400: s = 400 / min(w, h)
    if max(w, h) * s > 1900: s = 1900 / max(w, h)
    if s != 1.0: im = im.resize((max(1, int(w * s)), max(1, int(h * s))), Image.LANCZOS)
    buf = io.BytesIO(); im.save(buf, "JPEG", quality=90)
    return buf.getvalue()

def fal_video(prompt, seconds, aspect, key, image=None, resolution="720p", i2v_model="wan/v2.6/image-to-video/flash", queue="https://queue.fal.run", max_wait=900, poll=4):
    seconds = snap_seconds(seconds)
    body = {"prompt": prompt[:1400], "duration": str(seconds), "resolution": resolution, "enable_prompt_expansion": True}
    if image:
        model = i2v_model
        try: body["image_url"] = "data:image/jpeg;base64," + base64.b64encode(_prep_image(image)).decode()
        except Exception: raise UserError("That picture could not be read. Try a JPG or PNG.")
    else:
        model = "wan/v2.6/text-to-video"; body["aspect_ratio"] = aspect if aspect in WAN_ASPECTS else "16:9"; body["multi_shots"] = False
    H = {"Authorization": "Key " + key, "Content-Type": "application/json"}
    code, _, resp = _http(f"{queue}/{model}", data=json.dumps(body).encode(), headers=H, method="POST", timeout=120)
    if code in (400, 422):
        raise UserError("That prompt or picture was not accepted. Try describing it differently.")
    if code != 200: raise RuntimeError(f"fal submit failed {code}: {resp[:300]!r}")
    job = json.loads(resp); status_url, result_url = job.get("status_url"), job.get("response_url")
    if not status_url or not result_url: raise RuntimeError("fal returned no job links")
    t0 = time.time()
    while True:
        if time.time() - t0 > max_wait: raise RuntimeError("fal timed out")
        code, _, sb = _http(status_url, headers={"Authorization": "Key " + key}, timeout=60)
        if code == 200:
            st = json.loads(sb).get("status")
            if st == "COMPLETED": break
        elif code >= 400 and code != 429 and code < 500: raise RuntimeError(f"fal status failed {code}")
        time.sleep(poll)
    code, _, rb = _http(result_url, headers={"Authorization": "Key " + key}, timeout=120)
    if code in (400, 422): raise UserError("That prompt or picture was not accepted. Try describing it differently.")
    if code != 200: raise RuntimeError(f"fal result failed {code}: {rb[:300]!r}")
    vurl = (json.loads(rb).get("video") or {}).get("url")
    if not vurl: raise RuntimeError("fal returned no video")
    code, _, data = _http(vurl, timeout=300)
    if code != 200 or len(data) < 1000: raise RuntimeError("could not download the video")
    return data
