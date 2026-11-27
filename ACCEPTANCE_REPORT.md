# Local Acceptance Report — INDHU: The Birthday Experience

**Status:** Local UI acceptance completed in the Manus Sandbox. This is not production acceptance; the site has not been deployed or published.

## Opening sequence and panda

- **PASS — fresh entry:** A new visit shows “I Have a Surprise for You.” The protected celebration is not served before the final YES.
- **PASS — panda response:** The opening panda is a custom SVG. Hovering NO shows the sad expression; clicking NO shows the crying expression, animated tears on both cheeks, and retry text. YES advances to the password step and restores the happy path.
- **PASS — password:** A deliberately wrong value displays the rejection message. A disposable local-only test password was accepted; no production credential was used.
- **PASS — final gate wording:** After password validation, the gate displays “Are You Ready to See What’s Coming Up?” with “YES, let’s celebrate” and the panda in celebration mode with a birthday hat.
- **PASS — refresh and route protection:** Refreshing before the final YES returns to the opening gate. HTTP checks also confirmed that the birthday page is not served before completion and direct `/index.html` access is denied.
- **PASS — reveal:** The final YES serves the protected birthday hero. Its panda has the animated birthday hat, the entrance confetti renders, and the heart bloom is present with a 2.3-second `heartBloom` animation. The previously broken “Begin the birthday journey” CTA now advances to the Numbers panel; `window.goToPanel` is initialized.
- **PASS — restart:** The finale’s “Return to the beginning” control calls the restart endpoint, clears the browser session, and returns to the first gate screen.

## Birthday panels and visible controls

- **PASS — routed content:** The protected page exposes its ten birthday panels. The existing personal letter, family/friends wishes, separate Vijay wish, six gallery cards, cake, song and finale content were retained.
- **PASS — gallery:** All six cards render. The lightbox opened and closed using a temporary in-memory test SVG only. This verifies the control path, not the absent real photos.
- **PASS — letter:** The envelope seal opens the letter and “SEAL IT AGAIN” refolds it. The existing wording was not edited.
- **PASS — wishes carousel:** The Next arrow advanced the family/friends carousel, and selecting a wish dot changed its active state.
- **PASS — cake:** The manual “Blow Out Candles” control extinguishes the candles and updates the status. Microphone denial was simulated in the isolated browser; the page gave a clear fallback to the manual button. No real microphone permission was requested and no audio was recorded.
- **PASS — Vijay and song screens:** Vijay remains on a separate wish panel. Attempting to play either the Vijay recording or birthday song shows the expected unavailable-media notice rather than breaking the page.

## Local checks

- **PASS — syntax:** `npm run check`, `node --check server.mjs`, and `node --check` on the inline scripts in `gate.html` and `index.html`.
- **PASS — markup sanity:** Static HTML checks found unique IDs and the updated route, panda, and gate elements.
- **PASS — server flow:** HTTP smoke tests exercised fresh gate, wrong-password rejection, password unlock, refresh before final YES, final completion, protected page access, locked media, and restart/session clearing.
- **PASS — mobile smoke test:** Headless Chromium/Playwright at 390×844 tested the gate, wrong-password feedback, refresh-before-final-YES, reveal, hero CTA, gallery and cake. Those screens had no horizontal overflow, and the run reported no page errors.

## Incomplete before production

- The six real gallery photos, Vijay’s recording, and the birthday song have not been supplied or uploaded. The gallery therefore shows placeholders; `/api/media` returns the expected 503 while private storage is unconfigured.
- Render’s required environment values still need to be supplied: `BIRTHDAY_PASSWORD`, `SESSION_SECRET`, `SUPABASE_URL`, and `SUPABASE_SECRET_KEY`. The configured password/session used during local UI testing were disposable and are not in this archive.
- No Render service has been deployed or acceptance-tested, and no public URL/link has been created. Production media signing, real audio playback, and live-device/browser testing remain outstanding.
- The mobile check is a 390×844 Chromium smoke test, not validation across physical phones or all browser/OS combinations.

**Conclusion:** The local gate, router, principal interactions, and restart flow pass the checks above. Do not treat this as a production-ready birthday experience until the real media and required private configuration are supplied and the deployed service is tested. No publication was performed.
