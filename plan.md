# Indhu — The Birthday Experience

## Approved product and implementation direction

Implement the attached Master Development Plan v1.0 as the source of truth. Keep the existing single-page HTML/CSS/JavaScript foundation and rework its full-screen panel router to follow the approved 13-screen journey. Reuse the existing animated counter, milestone/calendar, family-and-friends wish text, polaroid gallery, exact letter text and envelope animation, cake, and celebration effects wherever practical. Do not alter any word of `CONFIG.letter`, add unrelated navigation/features, fabricate the Vijay recording, or expose the birthday password or Supabase secret in browser code. Serve the welcome/password/celebration-ready steps from a data-free public `gate.html`, using a single custom SVG panda identity for the normal, sad, crying, and happy states; after password validation, show “Are You Ready to See What’s Coming Up?” with a YES action and celebration-mode panda. Serve the main birthday page, including its personal writing, only when the server verifies both a password-unlocked session and a completed YES action.

The initial welcome and password are separate gated steps; validate through `POST /api/unlock`. A refresh before the final YES action returns to the gate; clicking YES calls `POST /api/complete` before returning to `/` for the authorized birthday page. A fresh birthday entry begins with confetti and a subtle animated heart bloom behind “Happy Birthday, Indhu!”; the hero panda wears an animated birthday hat. Before both gate steps are complete, `/` serves only the public gate and does not expose the letter or wish text. The loaded birthday experience always begins at the celebration, ignoring and clearing any stale panel hash. The finale restart calls `POST /api/restart` to clear the completed session and return to the gate. Keep Vijay's existing wish text in its own screen, separate from the family/friends carousel. A single shared birthday-song audio element serves the cake and song screen so the track can continue without restarting; the cake supplies a manual extinguish control and a calibrated microphone option. A separate Express service serves `/`, protects the main HTML and `/api/media` with the completed birthday session, and signs only the eight approved Supabase Storage objects in the private `birthday-world` bucket.

## Design

- **Design movement:** Keep the existing soft, romantic glassmorphism and animated storybook aesthetic.
- **Core principles:** intimate and personal; simple one-screen-at-a-time pacing; preserve existing personal writing; accessible, mobile-friendly controls.
- **Color philosophy:** retain the site's airy sky blue, lavender, aqua, and white palette to feel gentle and celebratory.
- **Layout paradigm:** full-viewport story panels advanced in a deliberate sequence, with a compact next/back progression instead of search/navigation clutter.
- **Signature elements:** floating balloons/hearts; the panda's changing expression; the existing wax-sealed envelope and polaroid gallery.
- **Interaction philosophy:** friendly, reversible steps; a playful NO response; clear password errors; always-available manual candle fallback; explicit play/pause controls.
- **Animation:** reuse existing panel transitions, balloon/heart drift, confetti, envelope unfold/refold, smoke, and polaroid hover/lightbox effects. Respect reduced-motion preferences.
- **Typography system:** retain Playfair Display for story headings, Plus Jakarta Sans for controls/body, and Caveat for handwritten captions.
- **Brand essence:** a private, one-link birthday story made for Indhu; tender, joyful, personal.
- **Brand voice:** warm, specific, affectionate. Examples: “I Have a Surprise for You”; “19 Years of Spreading Joy.”
- **Wordmark & logo:** keep the existing birthday-cake favicon and use the panda as the central story character.
- **Signature brand color:** the existing soft sky blue.

## Project structure

- `index.html` — existing frontend markup, styling, interactions, personal content and 13-screen router.
- `gate.html` — public, data-free welcome/password/celebration-ready flow with custom SVG expressions, animated tears and a birthday-hat panda; submits the password and final YES completion step to the server.
- `server.mjs` — Express app, environment-based password comparison, secure session cookie, attempt limiting, private Supabase signed-URL API, and website root/health routes.
- `package.json` / `package-lock.json` — pinned Node application dependencies and startup command.
- `render.yaml` — one Render Web Service declaration with environment-variable placeholders, not secret values.
- `.env.example` — names and descriptions only; no credentials or password values.
- `.gitignore` — excludes `.env`, dependencies and local artifacts.
- `README.md` — deployment/storage setup notes, including the assets still to be supplied.
- `TODO.md` — explicit outcome-level acceptance criteria copied from the attached requirements; incomplete outcomes remain open until evidence exists.

## Constraints and dependencies

The current workspace contains the original `index.html` and the requirements attachment; `gate.html` was added as the separate public password flow. No photos, Vijay recording, birthday song, Supabase credentials, Render environment, repository, or production URL are present. Consequently, implement the frontend/API integration and deployment scaffold without inventing private media or secrets; actual media playback and production storage/deployment remain blocked on those inputs. The specified birthday date is 28 November 2007; the celebration date is 28 November 2026. Keep the current password as a required Render environment variable, never as frontend data.
