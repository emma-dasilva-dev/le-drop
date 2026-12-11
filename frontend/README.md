# Le Drop — frontend test

A React + TypeScript implementation of the supplied mobile reference. The approved V3 artwork is rendered independently in Blender and loaded as a transparent PNG. No real-time 3D engine is required.

## Install

This archive is a source overlay for a standard Vite React TypeScript starter. Create the starter if it does not exist:

```bash
cd ~/Projects/le-drop
npm create vite@latest frontend -- --template react-ts
cd frontend
npm install
npm install lucide-react @fontsource/poppins
```

Extract the source archive into `frontend/`, replacing the starter's `src/App.tsx`, `src/main.tsx`, `src/index.css` and `index.html`. Back up any existing custom edits first. Copy the already-rendered PNG:

```bash
mkdir -p public/assets
cp ../assets/3d/drop-v3-final.png public/assets/drop.png
npm run dev
```

Open the address printed by Vite. Append `?demo=1` for a 35-second test countdown and controls to jump to zero or restart. Normal mode computes noon in Benin (UTC+01:00) independently of the visitor's device timezone. The mock campaign starts December 9, 2026 and ends December 31, 2026; dates outside the campaign are clamped to its endpoints. The hint and reward are mock data reused for each day. Adjust `src/lib/drop.ts` when the actual timezone or campaign schedule is confirmed.

## Verify

```bash
npm run build
npm run lint
npx tsc src/lib/drop.ts --target es2022 --module commonjs --outDir /tmp/le-drop-test
node tests/drop.test.cjs /tmp/le-drop-test/drop.js
```

Check a 320px and 390px viewport, desktop, keyboard tab order, demo countdown at zero, restart, reminder state, copy and share. Reduced-motion preferences are respected. The artwork is a single static PNG, so the reveal crossfades to a reward state rather than independently moving the shackle and curtains.

## Scope

- The reminder is a page-local reminder, not background push notifications.
- The reward code is explicitly fictitious. Real reward inventory and redemption need server-side enforcement and a server-authoritative deadline.
- The back control opens a minimal mock campaign view, not the real PAE navigation.
- Timer unit tests passed in the authoring environment. React build, lint and browser visual validation need to be run locally; npm access was unavailable in the authoring environment and the user's final Blender PNG was not provided.
