# Le Drop

A mobile-first frontend prototype for PAE's December campaign: one surprise, unlocked every day at noon. The exercise reproduces the supplied card design, implements a real countdown and introduces a custom reward reveal. Built with React, TypeScript, Vite, Poppins and CSS animation.

## Try the experience

- **[Live website](https://le-drop-demo.netlify.app/)** — current daily campaign.
- **[Interactive demo](https://le-drop-demo.netlify.app/?demo=1)** — test the reveal at any time.

Open the deployed site normally for the live campaign, or append `?demo=1` to its URL for a repeatable 5-second demonstration. Demo mode remains usable outside the campaign dates.

1. Watch the five-second countdown or select **Simuler midi** to restart it. The final three seconds progress from light red to deep red; the door opens automatically at zero.
2. Watch the lock dissolve and the pink curtains gather outward to reveal the day's illustrated reward. The clue disappears, and the countdown gives way to a dedicated redemption state.
3. Select **Récupérer mon code**, then **Copier mon code**.
4. Select **Jour suivant** to simulate the next date, then open **Les 21 portes** and tap a past date to replay its surprise. Past doors are labelled **Révélée**; future dates stay locked.
5. Select **Relancer** to replay the countdown and reset the mock claim.

## Functionality

| Feature | Implementation |
| --- | --- |
| Reference card | Responsive dark layout, Poppins, arched WebP artwork and matching controls |
| Live countdown | Absolute timestamps, noon in Benin (UTC+1), updates after tab suspension or reload; progressive red accents at 03, 02 and 01 seconds |
| Daily progression | December 11–31, 2026; advances at midnight; final campaign state on January 1 |
| Reveal | CSS lock dissolve and staggered curtain pleats; larger product illustration, restrained magenta lighting and clear reward typography; reduced-motion support |
| Calendar | 21 dates, featured current door, clickable Révélée archive entries and locked future dates; keyboard-accessible modal |
| Reward | 21 distinct fictional offers, pre-opening clues, vector illustrations and mock claim codes; selectable and copyable code panel; expired offers are view-only |
| Reminder | On-page opening feedback; optional .ics download in normal mode with a five-minute calendar alarm |
| Sharing | Native share where supported, clipboard or manual link fallback |
| Demo | Repeatable 5-second countdown, noon simulation and next-day simulation |

## Run locally

Requires Node.js 24 and npm.

```sh
git clone https://github.com/emma-dasilva-dev/le-drop.git
cd le-drop/frontend
npm ci
npm run dev
```

Open the Vite URL, typically `http://localhost:5173/?demo=1`. For mobile testing on the same Wi-Fi network, use `npm run dev -- --host 0.0.0.0` and open the network URL with the demo query parameter.

## Verification

```sh
npm test
npm run lint
npm run build
npm run preview
```

Thirteen automated tests cover countdown timing, midnight rollover across all 21 dates, calendar states, campaign expiry, reward uniqueness, calendar export, archive access and the five-second demo cycle. Netlify runs the suite before producing a TypeScript/Vite build; a failed test prevents publication.

The reward dataset contains 21 distinct titles, descriptions, clues and artwork identifiers. Run the commands above to verify the current checkout. Manual browser checks should cover the normal and demo modes, mobile layout, curtain reveal, keyboard navigation, reduced motion, archive replay and code copying.

## Project structure

- `frontend/src/App.tsx` — orchestration, interactions and demo controls.
- `frontend/src/lib/drop.ts` — campaign dates, time calculations, mock rewards and calendar export.
- `frontend/src/hooks/useClock.ts` — absolute clock and visibility handling.
- `frontend/src/components/` — countdown, calendar, date-specific vector artwork and reveal.
- `frontend/public/assets/` — closed artwork and curtain background.
- `frontend/tests/` — automated logic tests.
- `netlify.toml` — Netlify build configuration.

## Deployment

Import this GitHub repository into Netlify and deploy branch `main`. The root configuration sets the base directory to `frontend`, Node.js to 24, and publish directory to `dist` relative to the base. Netlify installs dependencies and runs `npm test && npm run build`. No environment variables or backend are required.

## Scope and assumptions

This is a frontend prototype, not a live promotion. The dates and Benin time zone follow the supplied design and project assumptions. Each date has a distinct fictional offer, clue and original SVG illustration, with no real partner or inventory. Past dates can be reviewed even after campaign expiry; claiming is restricted to the current open day. Claims and on-page reminders are held in the current page session; calendar alarms depend on importing the file into a calendar app. There are no background push notifications, real redemption, authentication or server-side enforcement. A production version would use server-authoritative time, inventory and one-time redemption. No sound plays.
