# Meterly Copilot instructions

## Design

Design Meterly as a calm, precise household utility tool with two distinct routes: a concise product landing page at `/` and the calculator at `/app`. The landing page should explain the tool and lead directly into estimating; keep it factual, avoid invented testimonials or performance claims, and make the calculator one click away. Keep the calculator itself utility-first, without a marketing hero. Use sentence-case labels and avoid gradients, decorative glow, stock imagery, emoji, and unnecessary shadows.

Use IBM Plex Sans for interface text and IBM Plex Mono with tabular numerals for figures only. Self-host both fonts. Define the dark-default and light-mode color tokens in CSS variables and map them with Tailwind `@theme`: page, surface, sunken surface, border, text, muted text, action, on-action, savings, and high usage. Use blue only for actions, selected states, links, and focus; green only for savings; amber only for high usage and warnings. Maintain WCAG AA contrast.

Use a compact 64px header, centered tabs, a monthly total, and a theme toggle. At desktop widths, use a 12-column layout with seven columns for inputs and five sticky columns for results; at mobile widths, use one column, bottom tabs, and a compact summary under the header. Keep cards at 12px radius and 20px padding (16px on mobile); controls are 44px high, with 8px button/input radii and 10px segmented-control radius.

Use shared Button, Card, Field, SegmentedControl, Slider, Stat, and EmptyState components. Keep utility language short and consistent: “Appliances”, “Meter reading”, “Habits”, “Monthly bill”, and “Possible savings”. Show meter usage in a digit-cell register, with an accessible plain-number alternative. Use charts only for real data, hide empty charts and all-zero breakdowns, and label projections clearly.

Use restrained 4px-based spacing, 1px borders, and 150–400ms purposeful transitions. Respect `prefers-reduced-motion`; do not use scroll reveals, bouncing, looping, or page-load fades.
