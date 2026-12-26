# Visuality Lab

## Run locally (Windows)
1. `python -m venv D:\vl-env` then `D:\vl-env\Scripts\activate`
2. `cd backend` and `pip install --no-cache-dir -r requirements.txt`
3. `copy .env.example .env` and put your NEW Gemini key and an APP_TOKEN inside
4. `uvicorn main:app --port 8000` then open http://localhost:8000
FFmpeg: uses system ffmpeg, or the one bundled with imageio-ffmpeg automatically.

## Deploy backend
`docker build -f backend/Dockerfile -t visuality-lab .` and run with env GEMINI_API_KEY and APP_TOKEN (HTTPS host).

## Android AAB (Tauri v2)
1. Edit `frontend/config.js` (API_URL, APP_TOKEN)
2. Install Node, Rust, Android Studio (SDK+NDK), JDK 17; set JAVA_HOME, ANDROID_HOME, NDK_HOME
3. `rustup target add aarch64-linux-android armv7-linux-androideabi i686-linux-android x86_64-linux-android`
4. `npm install` / `npx tauri icon app-icon.png` / `npx tauri android init` / `npx tauri android dev` / `npx tauri android build --aab`

## Editors
Image and video editors open a full-screen tool bar. Press Done (top right) to render, preview the finished project, then Save as file or Save as project. Saved projects live on the device (IndexedDB) and appear under Profile > My projects.

## Tabs
Create, Edit (Photo/Video), Profile (centre), Design Studio, Screen Recorder.
Screen recording uses the browser Screen Capture API (desktop Chrome/Edge/Firefox). Android WebView does not support it; an Android build needs a native MediaProjection plugin.

## Accounts and cloud sync (Supabase)
1. Run `supabase/schema.sql` in the Supabase SQL editor.
2. Authentication > Providers > Email: on. Authentication > SMTP: enter your email service details (host smtp.resend.com, port 465, user resend, password = a NEW Resend API key, sender on your verified domain).
3. Authentication > URL Configuration: Site URL and Redirect URLs must include where the app runs (e.g. http://localhost:8000).
4. Google: create an OAuth Web client in Google Cloud, redirect URI = your Supabase callback URL, paste Client ID/Secret in Supabase > Providers > Google.
5. Server: `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` in backend/.env turn on login checks (REQUIRE_LOGIN=1 to force it).
Optional offline copy of the library: save https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js as frontend/vendor/supabase.js

