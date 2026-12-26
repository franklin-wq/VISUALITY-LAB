"""Token wallet, ads rewards and Google Play purchases. All money logic lives here (server side)."""
import os, json, logging, urllib.request, urllib.error, urllib.parse
from fastapi import HTTPException

log = logging.getLogger("uvicorn.error")
SB = os.getenv("SUPABASE_URL", "").rstrip("/")
SECRET = os.getenv("SUPABASE_SECRET_KEY", "")
IMAGE_COST = int(os.getenv("TOKEN_IMAGE", "10"))
VIDEO_COST = int(os.getenv("TOKEN_VIDEO", "80"))
VIDEO_SECONDS = int(os.getenv("VIDEO_SECONDS", "4"))
WELCOME = int(os.getenv("WELCOME_TOKENS", "20"))
AD_REWARD = int(os.getenv("AD_REWARD", "5"))
AD_DAILY_CAP = int(os.getenv("AD_DAILY_CAP", "10"))
AD_SECRET = os.getenv("AD_CALLBACK_SECRET", "")
DEV_FAKE_ADS = os.getenv("DEV_FAKE_ADS", "0") == "1"
PRICE_PER_TOKEN = int(os.getenv("NAIRA_PER_TOKEN", "15"))
PACKAGE = os.getenv("PLAY_PACKAGE_NAME", "")
PLAY_SA = os.getenv("PLAY_SERVICE_ACCOUNT_JSON", "")
try:
    PACKS = json.loads(os.getenv("TOKEN_PACKS", "")) or {}
except Exception:
    PACKS = {}
if not PACKS:
    PACKS = {"tokens_50": 50, "tokens_100": 100, "tokens_250": 250, "tokens_500": 500}

def _unavailable():
    return HTTPException(503, "Tokens are temporarily unavailable. Please try again later.")

def rpc(fn, args):
    if not (SB and SECRET):
        log.error("SUPABASE_URL / SUPABASE_SECRET_KEY missing in backend/.env")
        raise _unavailable()
    h = {"apikey": SECRET, "Content-Type": "application/json"}
    if SECRET.startswith("eyJ"): h["Authorization"] = "Bearer " + SECRET
    req = urllib.request.Request(f"{SB}/rest/v1/rpc/{fn}", data=json.dumps(args).encode(), headers=h, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=12) as r:
            return json.loads(r.read() or "null")
    except urllib.error.HTTPError as e:
        log.error("Supabase rpc %s failed: %s %s", fn, e.code, e.read()[:300])
    except Exception as e:
        log.error("Supabase rpc %s failed: %s", fn, e)
    raise _unavailable()

def balance(uid): return int(rpc("vl_balance", {"uid": uid, "welcome": WELCOME}))
def grant(uid, n, why, ref=None): return int(rpc("vl_grant", {"uid": uid, "amount": n, "why": why, "r": ref}))
def spend(uid, n, why, ref):
    """Returns new balance, or None if the user cannot afford it."""
    balance(uid)
    b = int(rpc("vl_spend", {"uid": uid, "amount": n, "why": why, "r": ref}))
    return None if b < 0 else b
def grant_ad(uid, ref): return int(rpc("vl_grant_ad", {"uid": uid, "amount": AD_REWARD, "r": ref, "daily_cap": AD_DAILY_CAP}))

# ---------- Google Play ----------
def _play_token():
    from google.oauth2 import service_account
    import google.auth.transport.requests as gr
    creds = service_account.Credentials.from_service_account_file(PLAY_SA, scopes=["https://www.googleapis.com/auth/androidpublisher"])
    creds.refresh(gr.Request())
    return creds.token

def _play(method, product, token, suffix=""):
    url = (f"https://androidpublisher.googleapis.com/androidpublisher/v3/applications/{urllib.parse.quote(PACKAGE)}"
           f"/purchases/products/{urllib.parse.quote(product)}/tokens/{urllib.parse.quote(token, safe='')}{suffix}")
    req = urllib.request.Request(url, data=(b"" if method == "POST" else None), method=method,
                                 headers={"Authorization": "Bearer " + _play_token()})
    with urllib.request.urlopen(req, timeout=15) as r:
        body = r.read()
        return json.loads(body) if body else {}

def verify_purchase(uid, product_id, purchase_token):
    """Verify with Google, credit tokens once, then consume so the pack can be bought again."""
    if product_id not in PACKS: raise HTTPException(400, "Unknown token pack.")
    if not (PACKAGE and PLAY_SA and os.path.exists(PLAY_SA)):
        log.error("PLAY_PACKAGE_NAME / PLAY_SERVICE_ACCOUNT_JSON not set up")
        raise _unavailable()
    try:
        info = _play("GET", product_id, purchase_token)
    except Exception as e:
        log.error("Play verification failed: %s", e)
        raise HTTPException(400, "We couldn't verify that purchase.")
    if info.get("purchaseState") != 0: raise HTTPException(400, "That purchase is not completed.")
    owner = info.get("obfuscatedExternalAccountId")
    if owner and owner != uid: raise HTTPException(403, "That purchase belongs to another account.")
    b = grant(uid, PACKS[product_id], "purchase", purchase_token)
    try: _play("POST", product_id, purchase_token, ":consume")
    except Exception as e: log.warning("Play consume failed (will retry on next call): %s", e)
    return b
