# StudyMate design rules

## Design direction

Use a playful Memphis-inspired academic productivity interface: bold geometric shapes, high-contrast black outlines, offset shadows, clashing pastel colors, and confetti patterns. Keep text readable and layout responsive; apply decoration without obscuring content or controls.

## Colors

- Pink: `#FF71CE`
- Yellow: `#FFCE5C`
- Teal: `#86CCCA`
- Periwinkle: `#6A7BB4`
- Coral: `#FF6B6B`
- Aqua: `#4ECDC4`
- Sky blue: `#8EC5FF`
- Mint: `#A7F3D0`
- Lavender: `#C4B5FD`
- Paper: `#FFFEF7`
- Ink: `#111111`

Use the shared `--memphis-*` tokens in `client/src/styles/tokens.css`. Light and bright palette colors are for surfaces, borders, and large display details; use dark ink for text and controls to maintain WCAG AA contrast.

## Stylesheet organization

- Keep `client/src/styles/index.css` as the CSS import entry point.
- Put global resets and typography in `base.css`, reusable primitives in `components.css`, and feature styles in `features/<feature>.css`.
- Keep design tokens in `tokens.css`; avoid adding page-specific rules to the entry point.

## Typography and layout

- Use the Futura/Jost/League Spartan/Avenir Next font stack; keep body text comfortably readable.
- Use a consistent spacing scale and responsive layouts that work from 320px upward.
- Keep content widths readable and align related sections to a shared grid.
- Use rotated cards, hard offset shadows, dotted backgrounds, triangles, stripes, and squiggles as decorative accents rather than structural layout.
- Support keyboard navigation, visible focus, and reduced-motion preferences.

## Component standards

- Use functional React components and compose small reusable UI primitives.
- Keep feature-specific presentation in its feature folder; put only genuinely shared components in `components/`.
- Use semantic HTML, accessible names, and Lucide icons with appropriate labels. Icon-only controls must have an accessible name.
- Keep loading, empty, error, and success states explicit when adding real feature behavior.
- Avoid decorative complexity that harms contrast, obscures content, or breaks small screens; avoid unreviewed dependencies.
