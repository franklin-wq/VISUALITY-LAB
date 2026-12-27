"""Token rules in plain Python. Balances live in YOUR SUPABASE (tables vl_wallet / vl_txn); this file never stores money itself.
User actions (read balance, spend) use the signed-in user's own login. Only gifts (ads, purchases) need SUPABASE_SECRET_KEY."""
import os, json, hmac, uuid, logging, threading, urllib.request, urllib.error, urllib.parse

log = logging.getLogger("uvicorn.error")
def _i(k, d): return int(os.getenv(k, str(d)))
SB = os.getenv("SUPABASE_URL", "").rstrip("/")
PUB = os.getenv("SUPABASE_PUBLISHABLE_KEY", "")
SECRET = os.getenv("SUPABASE_SECRET_KEY", "")
IMAGE_COST = _i("TOKEN_IMAGE", 0)            # images are free
VIDEO_PER_SEC = _i("TOKEN_VIDEO_PER_SEC", 15)          # text to video (Wan 720p, costs you $0.10/s)
VIDEO_PER_SEC_PIC = _i("TOKEN_VIDEO_PER_SEC_PIC", 9)    # picture to video (Wan Flash 720p, costs you $0.05/s)
VIDEO_PER_SEC_BACKUP = _i("TOKEN_VIDEO_PER_SEC_BACKUP", 20)  # Veo backup (costs you about $0.15/s)
VIDEO_SECS = (5, 10, 15)
def video_cost(seconds, pic=False, backup=False):
    rate = VIDEO_PER_SEC_BACKUP if backup else (VIDEO_PER_SEC_PIC if pic else VIDEO_PER_SEC)
    return int(-(-seconds * rate // 1))
AD_REWARD = _i("AD_REWARD", 5)
AD_DAILY_CAP = _i("AD_DAILY_CAP", 10)
PRICE_PER_TOKEN = _i("NAIRA_PER_TOKEN", 15)
AD_SECRET = os.getenv("AD_CALLBACK_SECRET", "")
DEV_FAKE_ADS = os.getenv("DEV_FAKE_ADS", "0") == "1"
PACKAGE = os.getenv("PLAY_PACKAGE_NAME", "")
PLAY_SA = os.getenv("PLAY_SERVICE_ACCOUNT_JSON", "")
try: PACKS = json.loads(os.getenv("TOKEN_PACKS", "") or "{}")
except Exception: PACKS = {}
if not PACKS: PACKS = {"tokens_50": 50, "tokens_100": 100, "tokens_250": 250, "tokens_500": 500}

class ApiError(Exception):
    def __init__(self, code, detail): self.code, self.detail = code, detail

def configured(): return bool(SB and PUB)

def _call(fn, args, token=None, service=False):
    if not configured():
        log.error("SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY missing in backend/.env")
        raise ApiError(503, "Tokens are temporarily unavailable. Please try again later.")
    if service:
        if not SECRET: raise ApiError(503, "This isn't available yet.")
        h = {"apikey": SECRET}
        if SECRET.startswith("eyJ"): h["Authorization"] = "Bearer " + SECRET
    else:
        if not token: raise ApiError(401, "Please sign in to continue.")
        h = {"apikey": PUB, "Authorization": "Bearer " + token}
    h["Content-Type"] = "application/json"
    req = urllib.request.Request(f"{SB}/rest/v1/rpc/{fn}", data=json.dumps(args).encode(), headers=h, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=12) as r:
            return json.loads(r.read() or "null")
    except urllib.error.HTTPError as e:
        if e.code in (401, 403) and not service: raise ApiError(401, "Please sign in to continue.")
        log.error("Supabase %s failed: %s %s (did you run supabase/schema.sql?)", fn, e.code, e.read()[:300])
    except Exception as e:
        log.error("Supabase %s failed: %s", fn, e)
    raise ApiError(503, "Tokens are temporarily unavailable. Please try again later.")

def balance(token):
    """Creates the wallet with the 20 welcome tokens on first use (also for old accounts), then returns the balance."""
    return int(_call("my_balance", {}, token))

def info(token):
    return {"balance": balance(token), "image_cost": IMAGE_COST, "video_per_sec": VIDEO_PER_SEC, "video_per_sec_pic": VIDEO_PER_SEC_PIC, "video_secs": list(VIDEO_SECS), "ad_reward": AD_REWARD,
            "price_per_token": PRICE_PER_TOKEN, "packs": [{"id": k, "tokens": v} for k, v in PACKS.items()],
            "dev_ads": DEV_FAKE_ADS and bool(SECRET), "ads": bool(SECRET) and (bool(AD_SECRET) or DEV_FAKE_ADS),
            "buy": bool(SECRET and PACKAGE and PLAY_SA)}

_lock = threading.Lock(); _pending = {}

def charged(uid, token, cost, what, fn):
    """Check balance, do the job, and only take tokens AFTER it succeeded. A failed job costs nothing."""
    if cost <= 0: return fn()                     # free job: nothing to check or take
    bal = balance(token)
    with _lock:
        if bal - _pending.get(uid, 0) < cost: raise ApiError(402, f"Not enough tokens. You need {cost}.")
        _pending[uid] = _pending.get(uid, 0) + cost     # stops one user running several jobs on the same tokens
    held = cost
    try:
        out = fn()
        cost = int(out.pop("_cost", cost))          # a smaller real length can lower the price
        try:
            left = int(_call("spend_tokens", {"amount": cost, "why": what, "r": uuid.uuid4().hex}, token))
        except Exception as e:
            log.error("Could not take %s tokens from %s after a finished job: %s", cost, uid, e); left = -1
        if left < 0:
            log.warning("Spend refused after a finished job for %s", uid)
            try: left = balance(token)
            except Exception: left = None
        if left is not None: out["balance"] = left
        return out
    finally:
        with _lock:
            _pending[uid] = _pending.get(uid, 0) - held
            if _pending[uid] <= 0: _pending.pop(uid, None)

def ad_callback(user_id, event, k):
    """Server-to-server reward message from the ad network. This is the only way real ad rewards are given."""
    if not AD_SECRET or not hmac.compare_digest(k or "", AD_SECRET): raise ApiError(403, "Forbidden")
    try: uid = str(uuid.UUID(user_id))
    except Exception: raise ApiError(400, "Bad user")
    if not event: raise ApiError(400, "Bad event")
    r = int(_call("vl_grant_ad", {"uid": uid, "amount": AD_REWARD, "r": event, "cap": AD_DAILY_CAP}, service=True))
    return {"ok": True, "credited": r >= 0}

def ad_dev(uid, token):
    if not DEV_FAKE_ADS: raise ApiError(404, "Not found")
    r = int(_call("vl_grant_ad", {"uid": uid, "amount": AD_REWARD, "r": "dev-" + uuid.uuid4().hex, "cap": AD_DAILY_CAP}, service=True))
    if r == -2: raise ApiError(429, "Daily ad limit reached. Try again tomorrow.")
    return info(token)

# ---------- Google Play ----------
def _play_token():
    from google.oauth2 import service_account
    import google.auth.transport.requests as gr
    c = service_account.Credentials.from_service_account_file(PLAY_SA, scopes=["https://www.googleapis.com/auth/androidpublisher"])
    c.refresh(gr.Request()); return c.token

def _play(method, product, token, suffix=""):
    url = (f"https://androidpublisher.googleapis.com/androidpublisher/v3/applications/{urllib.parse.quote(PACKAGE)}"
           f"/purchases/products/{urllib.parse.quote(product)}/tokens/{urllib.parse.quote(token, safe='')}{suffix}")
    req = urllib.request.Request(url, data=(b"" if method == "POST" else None), method=method, headers={"Authorization": "Bearer " + _play_token()})
    with urllib.request.urlopen(req, timeout=15) as r:
        body = r.read(); return json.loads(body) if body else {}

def purchase(uid, token, product_id, purchase_token):
    """Verify with Google, add the tokens once, then mark the purchase used so it can be bought again."""
    if product_id not in PACKS: raise ApiError(400, "Unknown token pack.")
    if not (SECRET and PACKAGE and PLAY_SA and os.path.exists(PLAY_SA)):
        log.error("Play purchases are not set up (SUPABASE_SECRET_KEY, PLAY_PACKAGE_NAME, PLAY_SERVICE_ACCOUNT_JSON)")
        raise ApiError(503, "Buying tokens is not available yet.")
    try: p = _play("GET", product_id, purchase_token)
    except Exception as e:
        log.error("Play verification failed: %s", e); raise ApiError(400, "We couldn't verify that purchase.")
    if p.get("purchaseState") != 0: raise ApiError(400, "That purchase is not completed.")
    owner = p.get("obfuscatedExternalAccountId")
    if owner and owner != uid: raise ApiError(403, "That purchase belongs to another account.")
    _call("vl_credit", {"uid": uid, "amount": PACKS[product_id], "why": "purchase", "r": purchase_token}, service=True)
    try: _play("POST", product_id, purchase_token, ":consume")
    except Exception as e: log.warning("Play consume failed (a retry is safe): %s", e)
    return info(token)
