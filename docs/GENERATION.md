# Generation providers
- Images: Pollinations (free to users). Set POLLINATIONS_API_KEY in backend/.env (never in Git).
- Video: fal.ai Wan 2.6 first (text-to-video, or image-to-video when the user adds a picture). FAL_KEY in backend/.env.
- Backup: Google Veo/Imagen only if GEMINI_API_KEY is set and the main provider fails. A shorter backup clip costs fewer tokens.
- Video lengths: 5, 10 or 15 seconds (whatever the user types is rounded up). Price = seconds x TOKEN_VIDEO_PER_SEC (default 20).
- Wan price to you: $0.10 per second at 720p, $0.15 at 1080p (WAN_RESOLUTION).
- GitHub APK: Settings > Secrets and variables > Actions > Variables > New variable  API_URL = https://your-server
