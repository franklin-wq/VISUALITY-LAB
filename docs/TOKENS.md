# Visuality Lab tokens (stored in Supabase)

1. Supabase > SQL Editor: run supabase/schema.sql once (safe to run again).
2. Your backend/.env needs SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY (same as sign-in). Nothing else for basic tokens.

- First time an account opens the app it gets 20 tokens (old accounts too). The app reads the balance straight from Supabase.
- Image = 10 tokens each, video (4 s) = 80. Tokens are taken only AFTER a job succeeds, so a failed job costs nothing.
- Users cannot add tokens to themselves: the tables are locked and only the server can gift tokens.
- Ads / purchases need SUPABASE_SECRET_KEY in .env (server only). Ads: AppLovin MAX callback URL
  https://YOUR-SERVER/api/ads/callback?user_id={USER_ID}&event={EVENT_ID}&k=YOUR_AD_CALLBACK_SECRET
- Play purchases: consumable products tokens_50/100/250/500, service account JSON + PLAY_PACKAGE_NAME.
- android-plugin/ is an untested draft of the native ad + billing bridge.
- See balances / give tokens: commands at the bottom of supabase/schema.sql.
