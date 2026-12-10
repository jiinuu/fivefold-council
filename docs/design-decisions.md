# Fivefold implementation decisions

The user requested an English website, a striking first screen using their
reference directory, five cultural guides, name and birthday input, individual
brief opinions, click-to-expand details, and Vercel deployment. They then chose
screen creation and deployment before resuming secure API key setup.

## Applied REA findings

- The hero backdrop is an independently authored four-color radial field plus
  fine SVG noise, adapting monopo's observed four-color shader and grain.
- The background field uses a requestAnimationFrame loop and a 0.1
  interpolation coefficient, directly reflecting the observed easing principle.
  Country cards remain steady, without importing the Pixi renderer or branded
  textures.
- Touch and reduced-motion users get a static scene; decorative floating motion
  is disabled by the reduced-motion CSS branch.
- Tight display tracking of approximately -0.03em, freely available serif
  typography, stepped mobile layouts, and restrained gutters adapt the
  MOUTHWASH editorial hierarchy.
- The references were visually inspected at a 1470px viewport. This is an
  original adaptation, not a pixel-identical reproduction.

## Product-specific choices

All five countries, large national flags, original fortune still-life images,
the two inputs, and the main action appear together in the first desktop
viewport. A compact 3+2 country grid also keeps them in the first 390×844 mobile
viewport. Country names lead the cards and result summaries; guide names are
secondary. Results keep all five short takes in ordinary document flow and use
native dialogs for longer content. The guides are fictional cultural characters.

The five selected traditions are not labeled a verified Builder Day top-five
country ranking. The public event page lists cities and evolving entries, which
does not establish a comparable final participant-country ranking.

The preview performs no model calls. Sample opinions and dialogue are explicitly
identified in the UI. Name and birthday remain in browser memory unless the
visitor explicitly saves the reading. Saving creates a Supabase guest session
and stores an owner-protected row, with recent readings available on the same
browser. The UI explains this storage before the save action.
