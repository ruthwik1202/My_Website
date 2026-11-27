# Indhu — The Birthday Experience

The website preserves the existing birthday journey and adds a server-side access gate. Before authentication, `/` serves only `gate.html`, which contains the surprise, YES/NO interaction, password step, and a final “Are You Ready to See What’s Coming Up?” YES action with the illustrated panda in celebration mode. `POST /api/unlock` validates the existing password on the server; a separate `POST /api/complete` marks the final YES complete. Until then, refreshing returns the data-free gate rather than the birthday celebration. Only a completed session receives the main `index.html`, which contains the personal letter and wishes. The protected page always starts at the birthday celebration, shows a birthday-hat panda with a faint heart bloom and confetti entrance, and clears any stale panel hash. The finale restart calls `POST /api/restart` so it returns to the gate.

The gate panda is a custom inline SVG character with normal, sad, crying, and happy expressions. It uses one consistent illustrated face; NO hover/click change its expression, animate tears and trembling, and show the retry message. The celebration page reuses the same visual character instead of a panda emoji.

## Run locally

Use Node.js 20–22. Copy `.env.example` to `.env`, fill in the values privately, install dependencies with `npm ci`, and start with `npm start`. Do not commit `.env`. The site root is `/`; `/healthz` is the Render health route.

## Configure Supabase Storage

Create a **private** bucket named `birthday-world`. Upload the six photos at `photos/birthday-girl.jpeg` and `photos/memory-2.jpeg` through `photos/memory-6.jpeg`, plus the real recording at `audio/vijay-wish.mp3` and the actual birthday song at `audio/birthday-song.mp3`. If the supplied files use different extensions, update the fixed `APPROVED_MEDIA` allowlist in `server.mjs` to those exact filenames. Never make this bucket public.

## Configure Render

Create one Render Web Service from this directory (or use `render.yaml`). Set `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `BIRTHDAY_PASSWORD`, `SESSION_SECRET`, and `SESSION_COOKIE_SECURE=true` in Render Environment settings. Use the existing birthday password as the environment value; it is intentionally not included in client code or repository files. Use the current Supabase secret API key, or the legacy service-role key only if that is what the project currently uses. Keep the Render deployment on HTTPS.

The app rate-limits password attempts and sets an HTTP-only, secure, `SameSite=None` session cookie when `SESSION_COOKIE_SECURE=true`. `/api/media` requires both the password-unlocked session and the completed panda reveal, and only signs the eight hard-coded approved objects. The browser never receives the Supabase secret key.

## Media and completion status

This workspace currently has no personal photos, Vijay recording, birthday-song upload, Supabase project credentials, Render service configuration, or live Render URL. The local route, gate and media protections can be checked here, but the Render screenshot/first-visit acceptance cannot be verified without the live URL and deployed environment. Private-media playback and production end-to-end criteria remain pending until the real assets are uploaded and Render is configured. Microphone breath detection is a best-effort acoustic heuristic; it cannot guarantee that fans or other sustained sounds will never trigger it, so the manual candle button remains available.
