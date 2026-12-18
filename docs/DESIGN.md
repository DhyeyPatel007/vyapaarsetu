---
version: alpha
name: VyapaarSetu-hybrid
description: Hybrid agent UI for VyapaarSetu — Claude warmth, OpenAI restraint, Grok Bot roster/avatars, Dots computer pane, Muse approval gate. Flat colours, no gradients, no purple.
colors:
  canvas: "#faf9f5"
  surface: "#ffffff"
  surface-warm: "#efe9de"
  ink: "#181715"
  ink-soft: "#3d3d3a"
  muted: "#6c6a64"
  border: "#e6dfd8"
  accent: "#cc785c"
  accent-deep: "#a9583e"
  success: "#1a7f4b"
  warning: "#b7791f"
  danger: "#b3261e"
  dark-pane: "#141413"
typography:
  display: "Fraunces, Georgia, serif"
  body: "Inter, system-ui, sans-serif"
  mono: "JetBrains Mono, monospace"
rounded:
  card: 16
  pill: 999
  input: 24
spacing: [4, 8, 12, 16, 24, 32, 48, 64]
---

# VyapaarSetu Hybrid Design System

Sources gathered 17 Dec 2026: getdesign.md DESIGN.md analyses for Claude
(warm cream canvas #faf9f5, coral #cc785c, serif display), OpenAI
(near-monochrome restraint, paper white, black ink), Meta (confident blue
#0064E0 — rejected as primary, too corporate for micro-founders); xAI/Grok
Bot has no getdesign file — patterns from public teardowns (flat shape
avatars, roster sidebar, motion carries state). Dots = inspectable agent
computer pane. Muse = approval gate before anything goes out. Duet = hard
limits shown plainly.

## Decisions (hybrid, one UI)
- Canvas: Claude warm cream, NOT stark white, NOT dark-mode-first. Founders
  use cheap phones in daylight; warm paper reads trustworthy, like a ledger.
- Accent: Claude coral for primary actions only. Money/savings in green.
  Traps/warnings amber, blocked actions red. No gradients, no purple.
- Type: serif display for headlines (ledger/editorial trust), Inter body,
  mono for prices/quotes/math — numbers must look auditable.
- Agents: Grok Bot pattern — one flat shape + one colour + eyes per agent,
  readable at 16px in roster, animated state (idle glance, working focus,
  needs-you wide eyes, done squint). Five agents: Sourcing, Negotiator(s),
  Benchmark, Pooling, Guard/Harness.
- Layout (desktop demo): left roster sidebar (agents, not chats), centre
  live negotiation feed, right "agent computer" pane (Dots pattern) showing
  supplier pages/quotes the agents see. Founder approval bar pinned bottom:
  voice summary + Approve/Reject (Muse gate). Hard limits chip always
  visible: "Nothing commits without your approval" (Duet pattern).
- Mobile: single column, voice button dominant, approval card first.
- Components: pill buttons, 16px cards, 1px warm borders, no heavy shadows,
  quote cards with mono price + landed-cost breakdown, trap flags inline.
- Motion: transform/opacity only; price drops animate count-down; pooling
  reveal = five founder dots merging into one buyer badge (identities hidden).
