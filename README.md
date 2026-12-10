# Fivefold

An English, responsive web preview for a five-tradition divination council.

- Live site: https://fivefold-council.vercel.app/
- Public source: https://github.com/jiinuu/fivefold-council

The first screen shows all five countries with large flags and original fortune
imagery. On mobile, a compact 3+2 grid keeps the countries and form together.
Image prompts and asset credits are in [docs/image-prompts.md](docs/image-prompts.md).

## Run

Use npm run build to create the static production site in dist/.
Then use npm run dev and open http://localhost:4173.
Use npm run check for the JavaScript syntax check.
The build bundles the pinned Supabase JavaScript client with esbuild.
Install dependencies with npm ci before building.

## What works

- Name and birthday input, with native field validation.
- Five short perspectives and a scripted conversation preview.
- Personal growth, work, and relationship focus controls.
- Click a guide or perspective to open its details.
- Pick a perspective, change the supplied details, or try a sample.
- Save a reading, reopen it after a refresh, update its focus or favorite, and
  delete it. Supabase guest authentication and owner-only RLS protect each row.
- Mobile layouts, native accessible dialogs, keyboard controls, and reduced motion.

## Preview boundary

Interpretations are still a preview. No OpenAI API key has been created or
stored and no live model requests run. A visitor's name, birthday, focus,
favorite guide, and preview snapshot are sent to Supabase only after they click
Save my reading. Interpretations and discussion are authored sample content,
not calculated charts, research about a real person, or output from live agents.
Only Luna's conventional date-based sun-sign label is computed locally; exact
cusp dates and natal charts require astronomical calculation.

Saved readings are private to the visitor's Supabase guest session on the same
browser and origin. Clearing browser data or using a different device removes
access; there is no cross-device account recovery in this release. The browser
bundle contains a publishable key only. No service-role or secret key is used.
See [docs/supabase.md](docs/supabase.md) and [supabase/schema.sql](supabase/schema.sql).

The user chose to deploy the screen first after the secure API-key destination
confirmation was not approved. Future API work must preserve the requested
US$5 spend limit and same-day expiry, with actual enforcement verified before use.

## Cultural scope

Korean Saju, Chinese BaZi, Indian Vedic astrology, United States Western
astrology, and contemporary British tarot are five selected lenses. The guides
are fictional. These are not claims about the five most represented countries
at Supabase Builder Day; a participant-country ranking was not established by
the public event information.

## References

The user's design directory includes monopo London and MOUTHWASH Studio.
See docs/reference-evidence.md for the separate REA analysis and the distinction
between observed implementation and independently authored design choices.
