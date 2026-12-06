# Xakuraii

Lay Kimhoung’s interactive developer portfolio. The hero begins in armor, burns through to the real portrait, and reconstructs on hover. The Reveal armor button also works with touch and keyboard.

## Run locally

Use Node 24 and npm. Run `npm ci`, then `npm run dev`. For the production version, run `npm run build` and `npm run preview`.

## Verify

Run `npm run lint`, `npm run build`, then `npm test`. The Playwright suite launches installed Google Chrome and serves the built site on port 4197. Rebuild after source changes before testing. Run `npm run typecheck` for the standalone TypeScript check.

## Project structure

- `src/App.tsx`, `src/main.tsx` — root layout, Lenis + GSAP choreography, and entry bootstrap
- `src/components/` — UI modules grouped by domain (`common`, `effects`, `hero`, `navigation`, `sections`)
- `src/data/portfolio.ts` — documented copy, toolkit systems, navigation anchors, and journey milestones
- `src/hooks/` & `src/lib/` — reusable pointer/visibility hooks and centralized motion tokens
- `src/scenes/` & `src/shaders/` — React Three Fiber portrait combustion & 3D steel scenes and GLSL shaders
- `src/styles/` & `src/vendor/` — global design tokens, section styles, and vendored fire effects
- `tests/e2e/` — Playwright browser tests

Read [implementation progress](docs/IMPLEMENTATION_PROGRESS.md) for phase history, measured results, components, limitations, and next steps.

## Deployment settings

Vercel framework preset Vite, build command `npm run build`, output directory `dist`. All links within the site use section anchors. Fonts and art are served locally.
