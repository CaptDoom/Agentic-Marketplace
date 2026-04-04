# SwadeshCart Design Rules

This file is a repo-local design reference for translating SwadeshCart screens into Figma or keeping code and design aligned.

## Visual Thesis

SwadeshCart should feel like a premium Indian editorial bazaar: dark gallery surfaces, warm brass accents, tactile storytelling, and restrained commerce UI.

## Token Sources

- Tailwind theme: `frontend/tailwind.config.ts`
- Global CSS variables: `frontend/src/app/globals.css`

## Core Palette

- `brand.indigo`: deep editorial anchor
- `brand.terracotta`: primary CTA color
- `brand.turmeric`: highlight and reward accent
- `brand.ivory`: foreground text and premium contrast
- `brand.brass`: outline and framing tone
- `brand.clove`: elevated surface base

## Typography

- Display: Playfair Display for headlines and product names
- Sans: Poppins for primary UI text
- Body/mono fallback: Inter

## Layout Rules

- Max width: `max-w-7xl` for primary content shells
- Prefer sectional composition over dashboard card grids
- Use `accent-panel` and `editorial-frame` only where framing adds hierarchy
- Let imagery carry narrative weight on customer-facing screens

## Screen Inventory

- `/`: premium home/landing surface
- `/products`: catalog and filter workspace
- `/products/[slug]`: editorial product detail
- `/curator`: AI recommendation workspace
- `/auth`: OTP sign-in surface
- `/checkout`: checkout flow
- `/profile`: account and badge status
- `/rewards`: rewards storytelling and progress surface
- `/studio`: seller operations workspace

## Figma Handoff Notes

- Customer pages should favor visual storytelling and narrow, readable copy columns
- Operational pages should favor utility copy, compact density, and direct status/action framing
- Use one accent color per screen for hierarchy; avoid multi-accent noise
