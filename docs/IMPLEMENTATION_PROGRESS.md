# Implementation progress

## Current phase

Phase 10. Local production build and final Chrome verification passed. Content additions and physical-device profiling are the next work items.

## Requirements and decisions

- Use the two supplied matching WebP canvases. Render the armor first, ignite from below and reveal the real portrait; reverse on hover or explicit toggle.
- Black steel palette, ivory Barlow Condensed display type, DM Sans text, ember-orange focus. The left column introduces Lay Kimhoung, the right column stages the transformation.
- Keep a single fixed navigation structure through its split and merge. Three continuous flame strips belong to the individual groups.
- About, interactive skills, selected work, interactive steel study, journey and contact follow the hero. Use only documented personal details and available links.
- Separate ownership: GSAP for scroll choreography, Motion for navigation, shader for the burn, Lenis for scrolling.
- Skills consulted: brainstorming, frontend-design, animate, animation-performance. The optional master orchestration skill was absent from the installed directory.
- Content limits: one documented project, an original procedural katana, and a GitHub profile contact. No additional approved case-study materials or downloadable katana model were supplied.

## Motion blueprint

| Feature             | Trigger and timing                                 | Interaction and fallback                                                                                              |
| ------------------- | -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Glass and fire      | Split above 100px, merge below 50px, spring layout | Mobile menu; static ember edge when paused                                                                            |
| Armor               | Fresh scene, 3.3s bottom-to-top noisy combustion   | Pointer reconstructs armor, leave reverses; explicit toggle on touch and keyboard. Still images when motion is paused |
| Name and contours   | On load, stagger two lines; slow atmospheric drift | Immediately readable when motion is paused                                                                            |
| Featured work       | On entry, diagonal blade wipe                      | Readable without effects                                                                                              |
| Steel study         | Active while in view, pointer-driven tilt          | Static illustration fallback                                                                                          |
| Journey and contact | Section entry, short stagger and steel glint       | Fully visible in reduced motion                                                                                       |

## Original implementation sequence

Install the locked toolchain, verify the foundation, then implement and test the signature features before completing the content sections.

## Foundation and signature milestone

React 19, TypeScript strict, Vite 7, Tailwind, the motion stack and browser tooling installed at the root. Dependency install and the first production build passed. Both square portraits were resized together to 960px, retaining their alignment. The delivered pair totals 369,786 bytes compared with 2,467,546 bytes supplied. Originals remain at their supplied paths.
Implemented Nav, Fire, HeroArt, PortraitScene, visibility gating, pause and reduced-motion preferences. Added a procedural GLSL combustion boundary, heat displacement, rising sparks, ash and smoke. Browser verification underway. Additional skills consulted: threejs-shaders, threejs-react-three-fiber, cinematic-gsap-lenis-motion-system, webapp-testing.

## Signature verification

Phase 5 browser test passed in installed Chrome. The initial failed run caught a reserved GLSL variable and a missing favicon. Corrected both and verified refresh, WebGL canvas, toggle, rapid hover events, non-static flame pixels and scroll thresholds. Reviewed the desktop screenshot. Next: expand the remaining sections, verify shader progress directly, and inspect portrait scale and mobile layout.

## Content and refinement milestone

Phase 6 sections implemented: personal About photo, selectable technology groups, portfolio case study and live example, separate interactive steel material study, project journey and GitHub contact. The display-only 3D artwork is original procedural geometry with a locally rendered environment and desktop bloom. No GLB was supplied. Optional future case studies require public links and approved screenshots.
Phase 7 desktop inspection: the two portraits are aligned but the supplied real portrait occupies much less of its canvas. Added a gradual camera crop as the burn finishes, feathered the base, and retained the original framing during ignition. Changed the portrait loop to on-demand rendering once it settles. Browser tests will check the final states again.


## Final verification and performance

- Phase 7. Inspected rendered desktop, touch and 3D screenshots. A rendered screenshot exposed a stale shader uniform after the intro. Passed uniforms through the ShaderMaterial constructor and added pixel-level verification for the resting and reconstructed portraits.
- Phase 8. The optimized portrait pair uses 369,786 bytes versus 2,467,546 source bytes, an 85% reduction. The portrait switches to demand rendering at rest. Mobile uses capped resolution, and paused or reduced motion uses static media. The steel study loads on entering the viewport and unmounts on leaving. The larger shared R3F chunk is approximately 239 KB gzipped. Vite reports its standard chunk-size advisory.
- Phase 9. Strict typecheck, ESLint and production build passed. All five Playwright tests passed against the production preview. Tested desktop 1440×900, emulated touch 390×844, reload, shader compilation, image pixel changes, reversal, split/rejoin, changing fire pixels, project notes, skill selection, steel rotation control, pause persistence, keyboard toggle and unavailable WebGL. Screenshot artifacts are regenerated in test-results.
- The final local Chrome run sampled 89 settled animation frame intervals: median 6.9 ms, p95 7.1 ms. Encoded resource bodies recorded by the page totaled 1,278,771 bytes. These figures characterize the settled local page. Sustained GPU load during combustion, physical mobile performance, Safari, Firefox and long-session GPU memory remain unmeasured.
- Phase 10. A local Git repository is initialized. Vercel build settings and restart instructions are in README.md. The local production preview uses port 4173. Publication and remote repository setup are pending owner action.

## Components and entry points

| File | Responsibility |
| --- | --- |
| src/main.tsx | Page layout, intro typography, Lenis ticker and scoped ScrollTrigger lifecycle |
| src/Nav.tsx, src/Art.tsx | Persistent navigation groups, mobile menu, flame strips, portrait input and fallback |
| src/PortraitScene.tsx, src/portrait.glsl | Shared portrait mapping, interruptible combustion, particles, heat, framing and demand rendering |
| src/hooks.ts | Motion preference and pause state, WebGL capability, page and section visibility |
| src/Sections.tsx, src/Steel.tsx | Case study, tools, personal story, contact and interactive 3D study |
| tests/ | Production browser checks and frame sampling |

## Exact next steps for a maintainer

1. Run npm ci, npm run build and npm test from the project root. Installed Chrome is required for the current browser test configuration.
2. For additional case studies, obtain approved project descriptions, contributions, screenshots and public repository or demo URLs. Add them in Sections.tsx. The current case study features this portfolio and links to its live hero.
3. To expand the journey beyond the creation of this portfolio, obtain verified personal milestones. Confirm any additional contact channels before displaying them.
4. Profile the opening burn and the rotating material study on the target GTX 1650 Ti laptop and on a physical phone. Test keyboard, touch and WebGL fallback on Safari and Firefox. Record hardware, browser, resolution and frame time before changing quality thresholds.
5. When publication is requested, import the repository into Vercel using the settings in README.md, then verify the production URL.

## Theme and portrait revision

Added persisted light/dark mode, crimson accent, supplied SVG favicon and transparent WebP branding in navigation and project artwork. Centered and enlarged the portrait on desktop. Both portrait layers use the same texture mapping throughout the faster 2.5-second bottom-to-top burn. Hover now reveals a soft circular portion under the pointer and the button retains a full-image touch/keyboard alternative. Increased and reshaped procedural navbar flames.

Verified production build, lint and six Chrome Playwright tests, including light-mode persistence, pixel-based hover checks, touch and WebGL fallback. The portraits have different subject scale in the supplied images, so their facial details do not perfectly overlap even though their canvases remain fixed. Real-device performance and visual review across browsers remain pending.

## Theme and typography refinement

Unified both themes around crimson and steel, replaced the detached theme switch with a rounded control, and added coordinated masked scroll reveals to section headings and descriptive text. Hero supporting text and actions now enter with the heading. Reduced motion keeps text immediately visible and disables color transitions. Production build, lint and all six Chrome tests passed.

## Light-mode and text transition correction

Removed the inline body background that overrode the light theme, and applied theme colors to the entire document. Moved the desktop portrait to the right while preserving the mobile layout. Section text reveals now replay when scrolling back, and links and controls receive coordinated hover transitions. Production build and lint passed. Chrome verified light body and Journey text colors after theme transition and reload; the existing six browser checks also passed.

## Glass navigation and theme control

Moved the persistent theme control out of the navigation into a fixed bottom-left button, with mobile safe-area spacing. The navigation now uses translucent layered glass, backdrop blur and subtle highlights in both themes. Production build and lint passed. Chrome tests confirmed the toggle remains fixed while navigation splits, theme persistence, and existing portrait and navigation behavior.

## Circular theme transition

The theme button now triggers a circular View Transition from its bottom-left position, adapted from the supplied toggler. The animation falls back to an immediate change when View Transitions are unavailable or motion is reduced. Build and lint passed; four Chrome tests verified both directions, cleanup, persistence, reduced motion and navbar positioning. Actual frame performance across devices remains unmeasured.

## Hero theme-switch performance

Suspended the contour movement and canvas flame painting during the browser's theme snapshot, and paused portrait rendering until the theme transition ends. The portrait is explicitly invalidated afterward so an interrupted intro or hover resumes. The circular reveal and reduced-motion fallback remain intact.

In one local Chrome comparison of three 800 ms switches, the first maximum frame interval changed from 62.5 ms to 34.7 ms; subsequent maximums varied from 13.9–27.9 ms before to 13.9–20.9 ms after. First-switch p95 was 13.8 ms before and 14.0 ms after. This is a limited local sample, not a device-wide performance guarantee. Build, lint and portrait/theme browser checks passed. Profile on the user's hardware if lag persists.
