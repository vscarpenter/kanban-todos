---
name: Cascade
description: Ink on cool stone — a quiet, precisely-ruled kanban system built from platform fonts and 1.5px frames.
colors:
  ink-indigo: "#3B4A8C"
  ink-indigo-deep: "#2A3768"
  ink-indigo-tint: "rgba(59, 74, 140, 0.14)"
  cool-stone: "#F4F4F0"
  paper: "#FFFFFF"
  graphite: "#13141B"
  oat: "#DDDCDF"
  putty-100: "#EDEDEA"
  putty-200: "#E1E1DE"
  putty-300: "#CFCFCC"
  putty-500: "#6F6F75"
  putty-700: "#3A3B41"
  olive: "#788C5D"
  rust: "#B04A3F"
  ochre: "#C78E3F"
  blueprint: "#5C7CA3"
  dot-blue: "#3F627A"
  dot-amber: "#B07820"
  dot-green: "#4F7A4B"
  dot-rose: "#A8412A"
  dot-plum: "#6B4A87"
  dot-clay: "#9A6240"
  dot-moss: "#5C6B3C"
typography:
  display:
    fontFamily: "ui-serif, Georgia, 'Times New Roman', Times, serif"
    fontSize: "3rem"
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "ui-serif, Georgia, 'Times New Roman', Times, serif"
    fontSize: "2.25rem"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  title:
    fontFamily: "ui-serif, Georgia, 'Times New Roman', Times, serif"
    fontSize: "1.875rem"
    fontWeight: 500
    lineHeight: 1.22
    letterSpacing: "-0.008em"
  subtitle:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.005em"
  body:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "normal"
  card-title:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "-0.005em"
  label:
    fontFamily: "ui-monospace, 'SF Mono', Menlo, Monaco, Consolas, monospace"
    fontSize: "11px"
    fontWeight: 600
    lineHeight: "15px"
    letterSpacing: "0.14em"
  mono:
    fontFamily: "ui-monospace, 'SF Mono', Menlo, Monaco, Consolas, monospace"
    fontSize: "11px"
    fontWeight: 500
    lineHeight: 1.4
    fontFeature: "'tnum' 1, 'zero' 1"
rounded:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "14px"
  xl: "20px"
  pill: "999px"
spacing:
  sp-1: "4px"
  sp-2: "8px"
  sp-3: "12px"
  sp-4: "16px"
  sp-5: "24px"
  sp-6: "32px"
  sp-7: "48px"
  sp-8: "64px"
components:
  button-primary:
    backgroundColor: "{colors.ink-indigo}"
    textColor: "{colors.paper}"
    rounded: "{rounded.sm}"
    padding: "8px 16px"
    height: "36px"
  button-primary-hover:
    backgroundColor: "rgba(59, 74, 140, 0.9)"
    textColor: "{colors.paper}"
  button-outline:
    backgroundColor: "{colors.putty-100}"
    textColor: "{colors.graphite}"
    rounded: "{rounded.sm}"
    padding: "8px 16px"
    height: "36px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.graphite}"
    rounded: "{rounded.sm}"
    padding: "8px 16px"
    height: "36px"
  button-destructive:
    backgroundColor: "{colors.rust}"
    textColor: "#FFFFFF"
    rounded: "{rounded.sm}"
    padding: "8px 16px"
    height: "36px"
  input-field:
    backgroundColor: "{colors.putty-100}"
    textColor: "{colors.graphite}"
    rounded: "{rounded.sm}"
    padding: "4px 12px"
    height: "36px"
  card-task:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.graphite}"
    typography: "{typography.card-title}"
    rounded: "{rounded.md}"
    padding: "14px 14px 12px"
  column-kanban:
    backgroundColor: "{colors.putty-100}"
    textColor: "{colors.graphite}"
    rounded: "{rounded.lg}"
    padding: "16px 14px"
  column-count-pill:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.putty-500}"
    typography: "{typography.mono}"
    rounded: "{rounded.pill}"
    padding: "1px 6px"
  badge-default:
    backgroundColor: "{colors.ink-indigo}"
    textColor: "{colors.paper}"
    rounded: "{rounded.sm}"
    padding: "2px 8px"
---

# Design System: Cascade

<!-- impeccable:design-map -->
Name: Cascade
Colors: primary: ink-indigo #3B4A8C; tertiary: olive #788C5D; neutral: cool-stone #F4F4F0; primary: ink-indigo-deep #2A3768; tertiary: rust #B04A3F; tertiary: ochre #C78E3F (+6 more in the sidecar)
Fonts: ui-serif (display, headline, title); system-ui (subtitle, body, card-title); ui-monospace (label, mono)
Type sizes: display 3rem, headline 2.25rem, title 1.875rem, subtitle 1.5rem, body 16px, card-title 14px, label 11px, mono 11px
Spacing: sp-1 4px, sp-2 8px, sp-3 12px, sp-4 16px, sp-5 24px, sp-6 32px, sp-7 48px, sp-8 64px
Radius: xs 4px, sm 8px, md 12px, lg 14px, xl 20px, pill 999px
North Star: "The Field Notebook"
Rules:
- The Rationed Ink Rule. Ink Indigo carries one primary action per view, the active-board rule,
- The Locked Dot Rule. The seven board dot hexes are user data, not theme.
- The Cool Undertone Rule. Every neutral in this system leans cool.
- The Platform Font Rule. No webfont, ever.
- The Mono Label Rule. Every label, eyebrow, count, and metadata string is 11px uppercase mono at
- The Tabular Numeral Rule. Any number a person might scan a column of — counts, progress,
- The Serif Ceiling Rule. Serif stops at h3.
- The Frame-First Rule. Reach for a border before a shadow.
- The Lift-Is-Earned Rule. Elevation maps to interaction, not importance.
Elevation:
- Hairline: 0 1px 0 rgba(20,20,19,0.04)
- Resting: 0 1px 2px rgba(20,20,19,0.06)
- Raised: 0 4px 14px rgba(20,20,19,0.08)
- Card Hover: 0 10px 30px rgba(20,20,19,0.10)
- Overlay: 0 12px 28px rgba(20,20,19,0.12)
- Modal: 0 24px 48px rgba(20,20,19,0.18)
- Lift: 0 32px 60px rgba(20,20,19,0.22)
- Focus ring: 0 0 0 3px rgba(59,74,140,0.18)
Don't:
- Don't load a webfont.
- Don't introduce a second brand color.
- Don't remap, restyle, or re-theme the seven board dot hexes — they are persisted user data.
- Don't put a serif below h3, or a second label style anywhere.
- Don't give a resting surface a heavy shadow.
- Don't introduce a warm neutral, a cream, or a sepia; every neutral in this system leans cool.
- Don't use pure black or pure white for text — Graphite (`#13141B`) and Paper are the endpoints.
- Don't remove a focus outline.
- Don't lock the viewport or disable pinch-zoom to solve an iOS input-zoom problem; the 16px
- Don't use a hard 0px corner, or an organic/blob shape.
Do:
- Do use the 1.5px border as the first tool for separating any new surface (Putty 300 at rest,
- (+9 more)
Components (14): Buttons, Navigation (Sidebar), Kanban Column *(signature), Task Card *(signature), Stats Pill, Primary Button, Outline Button, Input Field, Task Card, Kanban Column Header, Sidebar Active Item, Eyebrow Label, Badge, Drag Ghost
Full: .impeccable/design-full.md (read a section when you need its detail)
