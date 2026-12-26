# Visuality Lab - tokens, ads and payments

## How it works
- Every number lives on YOUR server and in Supabase. The app only displays it.
- New account: 20 welcome tokens (once). Image = 10 tokens each. Video (4 s) = 80 tokens.
- A job charges first and refunds automatically if generation fails.
- Rewarded ad: AppLovin MAX calls your server (server-to-server) after the ad is finished; the server adds 5 tokens (max 10 ads/day, change AD_DAILY_CAP).
- Buying: Google Play Billing in the Android app -> app sends the purchase token to the server -> the server asks Google to verify, adds tokens once, then consumes the purchase.

## Setup order
1. Supabase SQL Editor: run supabase/schema.sql again (adds the token tables). Safe to re-run.
2. backend/.env: add SUPABASE_SECRET_KEY (Supabase > Settings > API Keys > secret). Server only. Add AD_CALLBACK_SECRET (long random text).
3. AppLovin MAX: create a rewarded ad unit. In Edit Ad Unit set "Server Side Callback URL" to
   https://YOUR-SERVER/api/ads/callback?user_id={USER_ID}&event={EVENT_ID}&k=YOUR_AD_CALLBACK_SECRET
   Add Unity Ads as a mediated network inside MAX (the Unity Ads adapter).
4. Play Console: create consumable in-app products tokens_50, tokens_100, tokens_250, tokens_500 (suggested NGN 750 / 1,500 / 3,750 / 7,500 at N15 per token).
   Create a service account with access to your app, download its JSON into backend/play-service-account.json and set PLAY_PACKAGE_NAME + PLAY_SERVICE_ACCOUNT_JSON.
5. Android: add android-plugin to the Tauri project (see the Kotlin and Rust draft files), fill in the MAX SDK key and ad unit id.

## Testing in the browser
Set DEV_FAKE_ADS=1 in backend/.env to fake a watched ad (never in production). Buying only works inside the Android app.
