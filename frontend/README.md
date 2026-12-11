# Le Drop — frontend test

A React + TypeScript implementation of the supplied mobile reference. The approved closed-state artwork is included as a WebP image. Earlier Blender experiments remain available as a scene generator. No real-time 3D engine is needed.

## Run locally

Use Node.js 24 and npm.

```bash
git clone https://github.com/emma-dasilva-dev/le-drop.git
cd le-drop/frontend
npm ci
npm run dev
```

If you already have the repository locally, pull instead of cloning again:

```bash
cd ~/Projects/le-drop
git pull --ff-only
cd frontend
npm ci
npm run dev
```

Open the URL printed by Vite. Append `?demo=1` for a 35-second test countdown, with controls to simulate noon or restart. The normal mode computes noon in Benin (UTC+01:00) independently of the device timezone. The mock campaign starts December 11, 2026 and ends December 31, 2026; dates outside it are clamped to its endpoints. The hint and reward are mock data reused for each day.

## Verify

```bash
npm test
npm run lint
npm run build
```

Check 320px and 390px viewports, desktop, keyboard tab order, the demo countdown at zero, restart, reminder state, copy and share. Open Les 21 portes, verify 21 dates, close by the X, Escape or backdrop, and confirm the current door changes from Ouvre à midi to Disponible at zero. Reduced-motion preferences are respected.

## Artwork

The current artwork is `frontend/public/assets/drop-realistic.webp`. The earlier V3 render and `scripts/render_scene_v3.py` are retained as development references. Blender working files and intermediate renders are excluded from version control.

## Scope

- The reminder is page-local, not background push notifications.
- The reward code is fictitious. Real reward inventory and redemption need server-side enforcement and a server-authoritative deadline.
- The back control and Les 21 portes open a native modal calendar. Today's door is featured first; future and past doors cannot be redeemed. Past doors are marked Passée, a prototype assumption.
- The artwork is a single static image; the reveal crossfades to a reward state.
- The timezone and campaign schedule are assumptions to confirm before production use.
- Six countdown and calendar unit tests passed in the authoring environment. Full build, lint and browser visual validation remain to be verified.
