"""Run:  python check_env.py   (from the backend folder). Shows which settings are filled in. Values are hidden."""
from pathlib import Path
from dotenv import dotenv_values

p = Path(__file__).parent / ".env"
print("Looking for:", p)
if not p.exists():
    print("NOT FOUND. Similar files here:", [x.name for x in p.parent.glob(".env*")] or "none")
    print("Create a file named exactly .env (not .env.txt) in this folder.")
    raise SystemExit(1)
v = dotenv_values(p)
ok = True
for k in ["POLLINATIONS_API_KEY", "FAL_KEY", "SUPABASE_URL", "SUPABASE_PUBLISHABLE_KEY"]:
    val = (v.get(k) or "").strip()
    if not val: ok = False
    print(f"  {k:26} {('set (' + str(len(val)) + ' chars)') if val else 'MISSING'}")
print("Ready:", "YES" if ok else "NO")
raise SystemExit(0 if ok else 1)
