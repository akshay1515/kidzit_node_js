---
name: "The KidzIt — Design System"
description: "Warm, calm, clinically trustworthy maternal wellness, cycle tracking, and pregnancy companion design system in warm cream ivory, deep olive moss green, soft moss mist, terracotta rose, and warm leaf green."
---

## Overview

The KidzIt is a warm, calm, clinically trustworthy maternal wellness, cycle tracking, and pregnancy companion app for expectant mothers and fathers. The visual aesthetic blends modern editorial wellness (inspired by Headspace, Flo, and Maven) with reassuring clinical clarity—clean breathing room, gentle warm ivory surfaces, soft olive-tinted elevation only on floating elements, and expressive editorial serif headings paired with tabular geometric sans-serif UI copy.

- **Brand Personality:** Gentle, reassuring, clinically grounded, and emotionally warm.
- **Target Audience:** Expectant mothers, fathers, and couples tracking cycles or navigating pregnancy milestones day by day.
- **Style:** Editorial Light-Mode Minimalism. Strictly avoid cliché hot-pink gradients, neon accents, cluttered borders, or heavy dark cards.

## Colors

The palette is anchored in **Warm Cream Ivory** (`#FBFAF1`) as the canvas and **Pure White** (`#FFFFFF`) for elevated cards with subtle `1px` borders (`#EAE8DE`). **Deep Olive Moss** (`#3B4D14`) leads primary actions and active navigation states, softened by **Moss Mist** (`#EEF2E2`, mapped to `lavender-mist` for seamless token compatibility) for active pills and icon wells. **Terracotta Rose** (`#D9786C`) highlights ovulation peaks, baby kick counter pulses, live badges, and milestone highlights, while **Warm Leaf Green** (`#6A7E40`) represents fertile window arcs, hydration progress, and completed checklist items.

```yaml
colors:
  primary: "#3B4D14"
  on-primary: "#FFFFFF"
  primary-container: "#ECF2DC"
  on-primary-container: "#3B4D14"
  warm-ivory: "#FBFAF1"
  pure-white: "#FFFFFF"
  hairline-border: "#EAE8DE"
  lavender-mist: "#EEF2E2"
  terracotta-rose: "#D9786C"
  terracotta-tint: "#FDF1EF"
  terracotta-deep: "#B34B3F"
  calm-sage: "#6A7E40"
  sage-tint: "#F1F5E8"
  sage-deep: "#3B4D14"
  ink: "#1B1C17"
  slate-plum: "#596246"
  muted-plum: "#76786B"
  safe-amber: "#E9C46A"
  safe-tint: "#FCF6E6"
  surface: "#FBFAF1"
  on-surface: "#1B1C17"
  surface-card: "#FFFFFF"
  on-surface-card: "#1B1C17"
  success: "#3B4D14"
  warning: "#98682C"
  error: "#BA1A1A"
```

- **Cycle Phase Rings & Calendar Dots:** Period (`#D9786C` terracotta-rose), Fertile (`#6A7E40` calm-sage), Ovulation (`#3B4D14` primary), Safe (`#E9C46A` safe-amber).
- **Contrast Discipline:** Always pair Deep Olive Moss (`#3B4D14`) with Pure White (`#FFFFFF`) or Moss Mist (`#EEF2E2`). For small text on light surfaces, use Ink (`#1B1C17`), Olive Slate (`#596246`), Sage Deep (`#3B4D14`), or Terracotta Deep (`#B34B3F`) to maintain WCAG AA contrast (4.5:1+), reserving Warm Leaf Green (`#6A7E40`) and Terracotta Rose (`#D9786C`) for rings, progress arcs, icons, and large accents.

## Typography

A dual-font editorial pairing: **Fraunces** brings warmth and human editorial grace to greetings, baby-week hero titles, and milestone cards, while **Plus Jakarta Sans** delivers crisp geometric legibility and `tabular-nums` alignment for dates, cycle days, kick timers, and hydration counts.

```yaml
typography:
  display:
    fontFamily: "Fraunces"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 38px
    letterSpacing: -0.5px
  h1:
    fontFamily: "Fraunces"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.25px
  h2:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.15px
  body:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-medium:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 15px
    fontWeight: 500
    lineHeight: 22px
    letterSpacing: 0px
  label:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  caption:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.1px
```

- **Tabular Numerals:** Apply `tabular-nums` on all cycle days, week/day counters, kick timers, hydration counts, and phone numbers.
- **Minimum Touch Targets:** Interactive controls, buttons, and bottom nav tabs maintain at least `48px` height/hit area.

## Layout & Spacing

Mobile-first `390×844` frame built on a strict **8pt spacing grid** with `16px` horizontal screen padding, `12px` gaps between cards, and `24px` vertical section spacing.

```yaml
spacing:
  xs: 4px
  sm: 8px
  gap: 12px
  screen-x: 16px
  card-pad: 16px
  lg: 20px
  section: 24px
  xl: 32px
```

## Elevation & Depth

Cards sit on **Pure White** (`#FFFFFF`) over the **Warm Ivory** (`#FAF7F4`) canvas with a subtle `1px` hairline border (`#EFE9E3`) and zero drop shadow. Only floating elements—such as the sticky 4-tab bottom navigation bar, floating quick-action buttons, or modal bottom sheets—use a very soft plum-tinted ambient shadow (`0 -4px 20px rgba(91, 62, 107, 0.06)` or `0 8px 24px rgba(91, 62, 107, 0.08)`).

## Shapes

Soft, approachable geometry across every surface:

```yaml
rounded:
  input: 12px
  button: 14px
  card: 20px
  sheet: 28px
  full: 9999px
```

## Motion & Micro-interaction

Calm, unhurried transitions that feel reassuring rather than snappy or mechanical.

```yaml
motion:
  tap-feedback:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  sheet-enter:
    duration: 280ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  ring-progress:
    duration: 450ms
    delay: 0ms
    timingFunction: cubic-bezier(0.25, 0.8, 0.25, 1)
```

## Voice & Content Strategy

- **Tone:** Warm, reassuring, clinically trustworthy, never alarmist or overly cutesy. Address expectant mothers and fathers with respect and clarity.
- **Capitalization:** Sentence case for headings, buttons, and navigation labels (`Good morning, Priya`, `Send OTP`, `Log Period`).
- **Action Labels:** Clear, concise verbs (`Continue`, `Send OTP`, `Read update`, `Log Period`).
- **Numbers & Dates:** Tabular numerals for all metrics (`5 / 8 glasses`, `10 kicks · 18m`, `Week 24 · Day 3`, `Cycle Day 14`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
