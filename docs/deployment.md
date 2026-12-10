# Deploy Result

- URL: https://fivefold-council.vercel.app
- Target: production
- Status: READY
- Framework: static HTML, CSS, JavaScript
- Source: public GitHub main branch
- Repository: https://github.com/jiinuu/fivefold-council
- Application commit: ed97d29c8709d3dc07814cf43598593d2124d64b
- Project: fivefold-council
- Project ID: prj_uAEnrnrpicjCadUC0Fvi8p2VUhM4
- Deployment ID: dpl_7XnWya2TnJYBE9BcbPFXYv6rke8u
- Team: jiinuus-projects
- Build duration: 4.725 seconds, from deployment buildingAt/ready timestamps

## Focused verification

- JavaScript syntax check and static production build passed.
- At 1470px desktop width: all five country cards, large flags, fortune images,
  and the two inputs and submit button were visible together.
- At 390×844 mobile size: all five countries and the complete form were visible
  in the first screen. The submit button ended at 678px; there was no horizontal
  overflow. A sample submission produced five summaries and a working detailed
  perspective dialog with its country image and flag.
- The production alias visibly served the revised country-first design, with
  all ten hero images loaded successfully (five flags and five photographs).
- The explicit dist build includes only index.html, styles.css, countries.css,
  app.js, and assets. Analysis bundles, documentation, other workspace projects,
  and environment files are excluded from the public website output.
- This is a static deployment with no function runtime or live-model calls.
- On the production domain, a sample reading was saved to Supabase, reopened
  after a page refresh, and deleted successfully. The verification row was
  removed; no visitor identity is automatically stored by the reading form.

## Release scope

The user chose frontend screen creation and deployment first.
No OpenAI API key was created or saved. No live AI reading or live agent debate
runs. The Supabase integration now saves name, birthday, selected topic, favorite
guide and the authored preview snapshot only after Save my reading is clicked.
Guest sessions and owner-only RLS protect saved records. Browser verification
covered saving, refreshing, reopening, updating and deleting a sample reading;
live API checks confirmed isolation between two different visitors. See
supabase.md for configuration and access-control details.
The request for a US$5 hard limit and same-day key expiry remains for the
separately approved API setup step; neither is claimed as already configured.

## Reference implementation

REA static evidence and exact public asset identities are in
reference-evidence.md. The release independently implements the four-color
field, fine grain, 0.1 pointer interpolation, editorial type spacing, and
touch/reduced-motion behavior. It does not distribute the acquired bundles.
