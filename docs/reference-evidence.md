# REA reference implementation evidence

Inspected 10 December 2026. Scope: public shipped JavaScript and CSS for the landing-page hero, background, typography, motion and responsive composition. No third-party page code was executed by REA. No proprietary bundle, image, font or mask is intended for redistribution in this app.

## Primary: monopo london

Source page: https://monopo.london/

### Acquired assets

- Intro implementation: https://monopo.london/_nuxt/fc1ae5f.js — 49,974 bytes; SHA-256 `f4504e3c138f2a74ee31de8d368a0e7e0c9b55aee0ac31d0f9aaf3f5c6edcc33`.
- Gradient custom element and GLSL: https://monopo.london/_nuxt/aaa3fb1.js — 214,427 bytes; SHA-256 `23a13c68ef679c84a7d6e0e57423bcadc9fb485697207b6cc01ece3021e4cb85`.
- Page-embedded stylesheet: `.reference/monopo/inline.css` — 99,204 bytes; SHA-256 `fde6405a5996428e61242c65e3f89019cede788a20a4d70da42eadd3ff94bcd7`.

### REA Evidence

- Gradient bundle parent: `ev_ef3a3f430d8e3c4684c4e959644b19ee638d3a4c860e634e8a6daa1b1a144f26`.
- Gradient summary projection: `ev_96aeb7abc052affd17352701f3ee2e867adb61ab5ed4f742adcc3dc75c531d51`.
- Intro bundle parent: `ev_056d22e06b142758f1b8e4272a11893b4981c2b0f2913945f3a2704eee63b91d`.
- Intro summary projection: `ev_ea746bbd42269de8994c66741d1f56b88940706578c5632b3d2b55a6b14f5e7c`.

REA statically parsed both selected bundles successfully, with zero parse failures. The first analysis visited 30,700 AST nodes; the second visited 12,024. Complete site coverage is not claimed.

### Observed implementation

1. The intro is full-viewport, overflow-clipped, white text over a fixed gradient layer. The `.c-PixiIntro` component uses a Pixi stage on desktop and a visible DOM gradient/text fallback on touch devices.
2. A registered `monopo-gradient` custom element renders a GLSL program with four color uniforms plus color size, spacing, rotation and spread. It aspect-corrects positions, applies derivative-noise displacement, mixes four distance-based color fields, then adds fine grain. The observed shader defaults include noise size 0.5 and intensity 0.04.
3. Pointer X maps to displacement in a 0–5 range; pointer Y maps to a seed in a −1–1 range. The update loop interpolates force, seed and lens coordinates toward their targets with a factor of 0.1. This produces eased, floating response rather than one-to-one cursor movement.
4. The lens is a layered composition: circular and inverse circular masks, a displacement filter with scale 20, and small RGB channel offsets. These are static source observations; REA did not demonstrate the effect at runtime.
5. Desktop English text is sized using 5.9895833333vw with a 47px initial minimum. Text lines are staggered horizontally; vertical positions use 1.4 times the measured line height. The introductory motion is 1.2 seconds with a 0.4 second initial delay and approximately 10vw of horizontal travel.
6. Touch/responsive branches use 767px as the principal mobile boundary; 979px and 1441px also appear in page CSS. Smaller footer labels are hidden on mobile rather than compressed. The principal motion easing is a smooth ease-out curve, cubic-bezier(.165,.84,.44,1).

### Apply to Fivefold

- Reimplement the four-color atmospheric field and fine-grain principle using an original lightweight background; use Fivefold colors and content.
- Use an original orb/lens that follows a fine pointer with 0.1 interpolation. Stop updates offscreen and when reduced motion is requested; use a static composition on coarse pointers.
- Retain a large responsive headline, staggered supporting elements and a restrained top navigation. Keep the name/birthday form readable and interactive above decorative layers.
- Preserve the visual contrast and depth hierarchy, without copying monopo's typography files, Japanese/English text swap, branded lens textures or full Pixi bundle.

## Secondary: MOUTHWASH Studio

Source page: https://mouthwash.studio/

### Acquired assets and REA Evidence

- Main stylesheet: https://mouthwash.studio/_next/static/immutable/chunks/3-0lnxe-n7ktm.css — 170,738 bytes; SHA-256 `a579932a90346aa80d05ff8c9f13b7667ec7ac9e337f01018b7e6fb3cc56f2c9`.
- Selected homepage chunk: https://mouthwash.studio/_next/static/immutable/chunks/2x3vn-zuto4jh.js — 42,051 bytes; SHA-256 `ec63f52787b7b69d7e83306e3f73e464c00ad701f63351f32d5cc57d88a9b8a6`.
- REA parent: `ev_3a5f48b722fb365377a4532827c41f838bb40f8d76fc3c57c675bc81e682272b`.
- Summary projection: `ev_8898df50251ae97ce74e9af8696518aca93ad25dc9bcf7319a7e0967aeb13422`.

REA parsed the selected chunk with zero parse failures and visited 13,665 AST nodes. Other chunks remain outside the selected analysis scope.

### Observed implementation and adaptation

- The CSS establishes tight display typography with approximately −0.03em tracking and a compact base line height. Sans-serif UI is paired with a serif font for supporting descriptions. Use that editorial contrast with freely available substitutes, rather than copying the supplied fonts.
- Responsive tokens reduce horizontal gutters to 2.5rem around the 1180px boundary and 2rem at the mobile boundary. Display sizes step down instead of relying on scaling alone.
- Gallery content is absolutely layered and centered in a full-size stage; captions anchor to the lower-left gutter. Use this hierarchy for the decorative council scene while keeping results in ordinary document flow.
- The stylesheet has a global `prefers-reduced-motion` branch that reduces animation and transition duration and restores ordinary scrolling. Apply equivalent motion accessibility.

## Coverage and remaining unknowns

This was a focused static inspection of public production assets, not a source-map recovery or complete architecture reconstruction. The REA analyses retained a bounded number of semantic graph records and reported partial relationship coverage; dynamic code, vendor dependencies, unselected chunks and runtime reachability remain unknown. CSS values and snippets were inspected directly in the acquired shipped assets. Screenshot appearance was previously observed by the main agent at a 1470px viewport; that visual observation is separate from the static REA Evidence.

The implementation should record its own design decisions separately. In particular, Fivefold's form, fictional guides, reading cards, preview results and agent prompts are original product decisions, not features observed on the reference sites.
