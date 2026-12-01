# MotherCare Voice

A mobile-first, multilingual, voice-first maternal healthcare platform designed for pregnant women and ASHA workers across India.

## Features

- **Entry Screen ("Choose your duty")**: Signature luminous radial orb branding with direct role selection for **Mother** and **ASHA Worker**.
- **Mother's Home Screen**: Rounded health records & medical document uploads, upcoming appointments & daily care reminders, multilingual support (`English`, `हिन्दी`, `தமிழ்`, `తెలుగు`, `বাংলা`, `मराठी`), and a one-handed bottom Voice Orb button.
- **Voice Assistant**: Powered by **ElevenLabs** (`eleven_multilingual_v2`) speech output and **Gemini** (`gemini-3.5-flash`) maternal guidance, with browser Web Speech API and offline clinical fallbacks, sentence confirmation/editing, and live ASHA worker assistance requests.
- **ASHA Worker Dashboard**: Live assistance requests, registered mothers list with PIN/consent-gated clinical access (demo PIN: `1234`), home visit tracking, ANC/PHC appointment tracking, and follow-up records.

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and add your API keys (kept server-side via Vite middleware; never committed):
   ```env
   ELEVENLABS_API_KEY=your_elevenlabs_api_key
   ELEVENLABS_VOICE_ID=EXAVITQu4vr4xnSDxMaL
   GEMINI_API_KEY=your_gemini_api_key
   GEMINI_MODEL=gemini-3.5-flash
   ```
3. Start the dev server:
   ```bash
   npm run dev
   ```

## GitHub Pages Deployment

The included workflow (`.github/workflows/deploy.yml`) automatically builds `dist/` and deploys to GitHub Pages on every push to `main`.

> **Note:** GitHub Pages hosts static files only, so `/api/tts` and `/api/ai` server middleware are not active on static Pages hosting—the static site automatically uses its built-in browser speech and offline guidance fallback unless connected to a backend/serverless proxy.

## Docker

Run the full app (including `/api/tts` and `/api/ai` proxy endpoints) in Docker:

```bash
docker compose up --build
```

Then open `http://localhost:4173`.


[Mothercare Voice](https://mothercarevoice.space-z.ai/)
