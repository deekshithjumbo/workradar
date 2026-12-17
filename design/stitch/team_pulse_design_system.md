---
name: "Team Pulse Light"
description: "A crisp, light-blue and pure-white dashboard design system built for 10-second manager clarity with Inter typography and calm elevation."
---

## Overview

Team Pulse Light is a clean, daylight-first productivity system designed for engineering and product team managers who need to read the state of the day in under ten seconds. It pairs a cool, airy `#F8FAFF` canvas with pure `#FFFFFF` cards, soft `#E8F2FF` summary highlights, and focused `#2563EB` primary actions. Status is communicated through restrained pill badges—never noisy borders or heavy chrome—while every surface stays calm, legible, and free of brand logos or decorative clutter.

## Colors

The palette preserves the exact reference colors: Primary Blue (`#2563EB`), Light Blue (`#E8F2FF`), Background (`#F8FAFF`), Card White (`#FFFFFF`), Text Primary (`#0F172A`), Text Secondary (`#64748B`), Success Green (`#22C55E`), and Urgent Red (`#EF4444`), paired with high-contrast foreground tokens and soft status pill containers.

- **Primary & Light Blue:** `#2563EB` anchors primary actions, active navigation states, and key icon badges; `#E8F2FF` forms the top summary banner and subtle hover/active tints.
- **Surfaces:** `#F8FAFF` provides a cool, low-glare canvas behind `#FFFFFF` cards separated by `#E2E8F0` hairline borders.
- **Semantic Status:** Soft pill containers (`#DCFCE7`, `#FEE2E2`, `#E8F2FF`, `#F3E8FF`) pair with dark, accessible text (`#166534`, `#B91C1C`, `#1D4ED8`, `#6D28D9`) so status pills read effortlessly at a glance.

```yaml
colors:
  primary: "#2563EB"
  on-primary: "#FFFFFF"
  primary-soft: "#E8F2FF"
  on-primary-soft: "#1E40AF"
  primary-deep: "#1D4ED8"
  surface: "#F8FAFF"
  surface-card: "#FFFFFF"
  surface-muted: "#F1F5F9"
  on-surface: "#0F172A"
  on-surface-secondary: "#64748B"
  outline: "#CBD5E1"
  outline-subtle: "#E2E8F0"
  success: "#22C55E"
  on-success: "#052E16"
  success-container: "#DCFCE7"
  on-success-container: "#166534"
  urgent: "#EF4444"
  on-urgent: "#1C1C1C"
  urgent-container: "#FEE2E2"
  on-urgent-container: "#B91C1C"
  info-container: "#DBEAFE"
  on-info-container: "#1E40AF"
  track-container: "#F3E8FF"
  on-track-container: "#6D28D9"
```

## Typography

All text uses **Inter** (weights 400, 500, 600, 700) for crisp geometric legibility across dense status lists, timestamps, and summary banners. Numerals and timestamps use `tabular-nums` so columns and times align cleanly.

```yaml
typography:
  display-md:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Inter"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.3px
  headline-md:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 21px
    letterSpacing: -0.1px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.1px
```

## Layout & Spacing

Laptop-first responsive layout (`1280px` primary desktop viewport, scaling cleanly down to `390px` mobile). A consistent `4px` / `8px` spacing grid keeps card interiors (`20px`–`24px` padding) distinct from page-level gaps (`16px`–`24px`). On mobile viewports, multi-column grids collapse to a single vertical stack and persistent sidebars convert to a compact top bar or bottom/drawer trigger.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 20px
  2xl: 24px
  3xl: 32px
```

## Elevation & Depth

Surfaces rely on tonal contrast (`#F8FAFF` canvas vs `#FFFFFF` cards) paired with crisp `1px` `#E2E8F0` hairline borders and whisper-soft ambient blue-tinted shadows (`0 2px 10px -2px rgba(37, 99, 235, 0.06)`). Top summary banners use `#E8F2FF` with subtle diagonal light-blue geometric accents and no heavy drop shadows.

## Shapes

Generous, friendly corner radii define the card and pill aesthetic: `16px` (`lg`) and `20px` (`xl`) for primary dashboard cards and summary banners, `12px` (`md`) for nested list rows or nav items, and `9999px` (`full`) for status pills, icon badges, and secondary pill buttons.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 14px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are crisp and immediate (`120ms` ease-out) for hover states on rows, pill buttons, and navigation items. Nothing loops or bounces.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone:** Direct, factual, and calm. Managers scan for signal in 10 seconds—no filler, no buzzwords, no exclamation marks.
- **Capitalisation:** Sentence case for all card titles (`Top work today`, `What happened today`, `Needs attention now`, `Who is blocked`), item titles, and status pills.
- **No logos or names:** Never display app logos, company wordmarks, or personal names; identify blocked owners by role or team handle (e.g., `Backend Lead`, `Design Systems`, `Mobile Core`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
