# Le Drop

A mobile-first frontend exercise for PAE: a daily surprise unlocked at noon during the December campaign. Built with React, TypeScript and Vite, with Poppins typography and CSS animation.

## Try the experience

- **[Live website](https://le-drop-demo.netlify.app/)** — current daily campaign.
- **[Interactive demo](https://le-drop-demo.netlify.app/?demo=1)** — test the reveal at any time.

Open the deployed site normally for the live campaign, or append `?demo=1` to its URL for a repeatable 5-second demonstration. Demo mode remains usable outside the campaign dates.

1. Watch the five-second countdown or select **Simuler midi** to restart it; the door opens automatically at zero.
2. Watch the lock dissolve and the pink curtain panels open to reveal the illustrative reward.
3. Select **Récupérer mon code**, then **Copier mon code**.
4. Select **Jour suivant** to simulate the next date, then open **Les 21 portes** and tap a past date to replay its surprise. Future dates stay locked.
5. Select **Relancer** to replay the countdown and reset the mock claim.

## Functionality

| Feature | Implementation |
| --- | --- |
| Reference card | Responsive dark layout, Poppins, arched WebP artwork and matching controls |
| Live countdown | Absolute timestamps, noon in Benin (UTC+1), updates after tab suspension or reload |
| Daily progression | December 11–31, 2026; advances at midnight; final campaign state on January 1 |
| Reveal | CSS lock dissolve, twelve connected gathering folds and a staged product showcase; reduced-motion support |
| Calendar | 21 dates, featured current door, browsable archive and locked future states, keyboard-accessible modal |
| Reward | 21 distinct fictional offers, clues, vector illustrations and claim codes; expired offers are view-only |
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

Thirteen unit tests cover the countdown, midnight rollover on all 21 dates, calendar states, campaign expiry, distinct mock rewards and calendar reminders. All ten original tests passed in the local submission build; the additional demo and archive tests and updated motion branch still require a fresh verification. ESLint and the TypeScript/Vite production build completed successfully. The dependency audit reported zero known vulnerabilities.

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
