# Design system

## Surface

Akademia Terminale is an operational learner portal. The first screen explains the single-class model, then connects a learner to a discipline, a clearly marked sample lesson, and a test-only document order.

## Visual language

- Mineral-white page background (`#f0f1e9`) with deep forest ink (`#14251f`).
- Acid-lime (`#d7f45b`) marks the unified class; vermilion (`#df5635`) marks active learning and purchase actions.
- System sans-serif typography keeps the interface fast and legible without a remote font dependency.
- The class register is the signature object: bold, high-contrast, and slightly rotated. Discipline navigation uses ruled rows rather than a grid of repeated cards.

## Interaction

- The top navigation anchors to courses and documents.
- A discipline opens its sample lesson inline; lesson text and curriculum provenance remain explicit.
- Document selection reveals an inline phone form. Orders show pending, confirmed, or failed states; mock completion controls are visible only for mock orders.
- Keyboard focus is clearly outlined. Reduced-motion preferences disable authored motion.

## Responsive behavior

The class introduction and register sit side by side on wide screens and stack on narrow screens. Discipline rows use two columns on wide screens and one column on mobile. Document details, test price, and action reorder into a vertical flow on mobile.

## Content boundaries

Discipline names come from the official lycée coefficients/hour document. No official PDFs are bundled. All lessons, document copy, and test pricing are demonstrations, not official curriculum or commercial catalog content.
