# MLS public motion system

Public marketing pages use one viewport-position-driven system in
`src/lib/publicMotion.js` and `src/publicMotion.css`, replacing legacy
one-shot entrance animations. Motion is reversible by construction.

- Full-bleed image heroes share the home hero's restrained zoom and vertical
  movement, with a smaller range on mobile. Use the existing hero media
  selectors or extend the shared list for new hero layouts.
- Headings, photos and selected diagrams follow a smooth entry/exit curve
  with a stationary reading zone in the middle of the viewport. Profiles
  vary the effect and strength according to page purpose.
- Graphic meters use a small decorative scale adjustment, not a change to
  their semantic values. Form fields, controls, live announcements, and
  interactive testimonial/timeline details are excluded from scroll motion.
- Hover, menu, testimonial, selection and form-state feedback remain timed
  interactions, with shared standard timings and easing where applicable.
- One passive scroll listener and an animation-frame scheduler batch
  measurements before style writes; an intersection observer keeps the
  active set bounded. No scroll interception, forced smooth scrolling or
  animation-driven content hiding.
- Browser and site reduced-motion preferences disable scroll effects,
  including when toggled while a page is open. With JS disabled, content
  renders normally. Private operational portal screens are not scrolled
  or transformed by this system.

When adding a page, use the shared semantic selectors and motion profile;
do not add another entrance animation or overlapping transform to a
registered item. Introduce special selectors only for meaningful visuals.
Test both scroll directions, desktop/mobile, focus, and reduced motion.
