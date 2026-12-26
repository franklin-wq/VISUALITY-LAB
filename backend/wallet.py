"""Token wallet stored in a local SQLite file. No extra services or keys needed.
IMPORTANT: keep DATA_DIR on a persistent disk when you host the server, or balances are lost on redeploy."""
import os, sqlite3, time, threading
from pathlib import Path

DATA_DIR = Path(os.getenv("DATA_DIR") or (Path(__file__).parent / "data"))
DB = DATA_DIR / "wallet.db"
_init_lock = threading.Lock()
_ready = False

SCHEMA = """
CREATE TABLE IF NOT EXISTS wallets (user_id TEXT PRIMARY KEY, balance INTEGER NOT NULL DEFAULT 0 CHECK (balance >= 0), created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS ledger (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id TEXT NOT NULL, delta INTEGER NOT NULL,
  reason TEXT NOT NULL, ref TEXT, created_at INTEGER NOT NULL, UNIQUE (reason, ref));
CREATE INDEX IF NOT EXISTS ledger_user ON ledger (user_id, reason, created_at);
"""

def _conn():
    global _ready
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    c = sqlite3.connect(DB, timeout=30, isolation_level=None)
    c.execute("PRAGMA journal_mode=WAL"); c.execute("PRAGMA busy_timeout=30000")
    if not _ready:
        with _init_lock:
            c.executescript(SCHEMA); _ready = True
    return c

class _Tx:
    def __enter__(self):
        self.c = _conn(); self.c.execute("BEGIN IMMEDIATE"); return self.c
    def __exit__(self, et, ev, tb):
        try: self.c.execute("ROLLBACK" if et else "COMMIT")
        finally: self.c.close()
        return False

def _entry(c, uid, delta, reason, ref):
    """Writes a ledger line; returns False if (reason, ref) was already recorded."""
    cur = c.execute("INSERT OR IGNORE INTO ledger (user_id, delta, reason, ref, created_at) VALUES (?,?,?,?,?)",
                    (uid, delta, reason, ref, int(time.time())))
    return cur.rowcount == 1

def _bal(c, uid):
    r = c.execute("SELECT balance FROM wallets WHERE user_id=?", (uid,)).fetchone()
    return r[0] if r else 0

def _ensure(c, uid, welcome):
    """Creates the wallet and gives the welcome tokens exactly once per user (old users included)."""
    c.execute("INSERT OR IGNORE INTO wallets (user_id, balance, created_at) VALUES (?,0,?)", (uid, int(time.time())))
    if welcome > 0 and _entry(c, uid, welcome, "welcome", uid):
        c.execute("UPDATE wallets SET balance = balance + ? WHERE user_id=?", (welcome, uid))

def balance(uid, welcome=0):
    with _Tx() as c:
        _ensure(c, uid, welcome); return _bal(c, uid)

def grant(uid, n, reason, ref=None, welcome=0):
    """Adds tokens. With a ref it is idempotent: the same (reason, ref) is only ever applied once."""
    with _Tx() as c:
        _ensure(c, uid, welcome)
        if _entry(c, uid, n, reason, ref):
            c.execute("UPDATE wallets SET balance = balance + ? WHERE user_id=?", (n, uid))
        return _bal(c, uid)

def spend(uid, n, reason, ref, welcome=0):
    """Returns the new balance, or None if the user cannot afford it. Never goes below zero."""
    with _Tx() as c:
        _ensure(c, uid, welcome)
        cur = c.execute("UPDATE wallets SET balance = balance - ? WHERE user_id=? AND balance >= ?", (n, uid, n))
        if cur.rowcount == 0: return None
        _entry(c, uid, -n, reason, ref)
        return _bal(c, uid)

def _lagos_day_start(now=None):
    now = int(now if now is not None else time.time())
    return ((now + 3600) // 86400) * 86400 - 3600   # Nigeria is UTC+1, no daylight saving

def grant_ad(uid, n, ref, cap, welcome=0, now=None):
    """Ad reward, at most `cap` per day. Returns new balance, or None if capped. Same ref twice = no double reward."""
    with _Tx() as c:
        _ensure(c, uid, welcome)
        seen = c.execute("SELECT 1 FROM ledger WHERE reason='ad' AND ref=?", (ref,)).fetchone()
        if seen: return _bal(c, uid)
        used = c.execute("SELECT COUNT(*) FROM ledger WHERE user_id=? AND reason='ad' AND created_at>=?", (uid, _lagos_day_start(now))).fetchone()[0]
        if used >= cap: return None
        _entry(c, uid, n, "ad", ref)
        c.execute("UPDATE wallets SET balance = balance + ? WHERE user_id=?", (n, uid))
        return _bal(c, uid)

def selftest():
    """True if the wallet file can be created and written (nothing is kept)."""
    try:
        with _Tx() as c:
            c.execute("INSERT INTO wallets (user_id, balance, created_at) VALUES ('__selftest__',0,0)")
            raise RuntimeError("rollback")
    except RuntimeError:
        return True
    except Exception:
        return False
