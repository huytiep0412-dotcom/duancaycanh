---
name: "Aether Plant Shop — Botanical Editorial"
description: "A minimalist, light-filled botanical editorial design system for Aether Plant Shop, pairing Deep Forest Green and Warm Cream with Terracotta accents and editorial serif typography."
---

## Overview

Aether Plant Shop embodies a calm, sunlit botanical editorial aesthetic. Designed for discerning urban plant lovers in Vietnam, the interface balances museum-like product presentation with effortless e-commerce discovery. Generous Warm Cream negative space lets lush indoor and outdoor plant photography breathe, while Deep Forest Green anchors authority and Terracotta highlights curated picks and calls to action.

## Colors

The palette is rooted in natural botanical tones: **Deep Forest Green** (`#1B4332`) for primary actions, navigation anchors, and the footer; **Sage Leaf** (`#40916C`) for botanical accents and secondary highlights; **Warm Cream** (`#FAF9F6`) as the airy canvas; **Terracotta** (`#C86D51`) for warm editorial CTAs and "Bán chạy" badges; and **Charcoal** (`#1F2937`) for crisp, legible Vietnamese typography.

```yaml
colors:
  deep-forest-green: "#1B4332"
  sage-leaf: "#40916C"
  warm-cream: "#FAF9F6"
  terracotta: "#C86D51"
  charcoal: "#1F2937"
  primary: "#1B4332"
  on-primary: "#FFFFFF"
  primary-container: "#C1ECD4"
  on-primary-container: "#0E3727"
  secondary: "#116C4A"
  on-secondary: "#FFFFFF"
  secondary-container: "#EBF3EC"
  on-secondary-container: "#1B4332"
  tertiary: "#97472E"
  on-tertiary: "#FFFFFF"
  tertiary-container: "#FFEDE8"
  on-tertiary-container: "#5B1A05"
  gold: "#92400E"
  on-gold: "#FFFFFF"
  gold-container: "#FEF3C7"
  on-gold-container: "#78350F"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
  error-container: "#FFDAD6"
  on-error-container: "#93000A"
  background: "#FAF9F6"
  on-background: "#1F2937"
  surface: "#FAF9F6"
  surface-container-lowest: "#FFFFFF"
  surface-container-low: "#F4F3F1"
  surface-container: "#EFEEEB"
  surface-container-high: "#E9E8E5"
  surface-container-highest: "#E3E2E0"
  on-surface: "#1F2937"
  on-surface-variant: "#4B5563"
  outline: "#717973"
  outline-variant: "#DDE4DE"
```

## Typography

A high-contrast editorial pairing built for Vietnamese diacritics: **Playfair** brings timeless botanical magazine elegance to hero and section headlines, while **Plus Jakarta Sans** delivers crisp geometric clarity for product names, filter controls, prices, and body copy. **Red Hat Mono** is reserved for SKU codes and tabular numerals.

```yaml
typography:
  display-lg:
    fontFamily: "Playfair"
    fontSize: 52px
    fontWeight: 600
    lineHeight: 60px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Playfair"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Playfair"
    fontSize: 36px
    fontWeight: 600
    lineHeight: 44px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Playfair"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: 0px
  headline-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-sm:
    fontFamily: "Red Hat Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop layouts use a centered max-width container (`1280px`) with generous horizontal page margins (`32px` on desktop, `16px` on mobile) and a 12-column CSS Grid. Product catalogs use a 4-column grid on desktop, 2-column on tablet, and 1-column on mobile. Spacing adheres strictly to an 8px rhythm with 4px half-steps for tight chip/badge padding.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 64px
  page-margin: 32px
```

## Elevation & Depth

Hierarchy relies on tonal surface stepping (`surface` → `surface-container-lowest` for crisp white product cards) and subtle `1px` `outline-variant` borders rather than heavy drop shadows. Hovering a product card introduces a gentle, diffused botanical shadow and subtle image scale without shifting layout.

## Shapes

Organic yet structured geometry: product cards and hero imagery use soft `12px`–`16px` corners, buttons and filter dropdowns use `8px`–`9999px` pill radii, and status badges/material chips use `9999px` full pills to echo the natural curvature of ceramic pots and leaves.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is calm, unhurried, and tactile—like a leaf settling in a breeze. Interactive hover states respond within `150ms` using `ease-out`, while image zoom and card elevation transitions glide smoothly over `250ms`. Only `transform`, `opacity`, and `color` animate.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

All UI copy is written in natural, warm, modern Vietnamese. Product titles are concise and botanical; descriptions are 1-line evocative notes; prices use Vietnamese Dong formatting with dot thousands separators and `đ` suffix (e.g., `450.000đ`). Action labels use clear verbs ("Khám Phá Ngay", "Thêm vào giỏ").

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Searchbar** → `@components/searchbar.html` — `searchbar-standard`, `searchbar-with-suggestions`
