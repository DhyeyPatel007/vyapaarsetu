# GHCI Project Brief — VyapaarSetu

## Status

- **Event:** GHCI 27 (Grace Hopper Celebration India)
- **Team:** TEAM SON — Dhyey Patel (lead), Kartikey Singh, Khushi Purwar
- **Problem Statement:** PS1, Founder's Edge
- **Project:** VyapaarSetu (renamed 13 Dec 2026 from SaudaSwarm)
- **Round 1:** Submitted, 442/500 words
- **Round 1 result:** **SHORTLISTED for Round 2** (MyCareernet email, 16 Dec 2026)
- **Round 2 window:** Prototype creation 17 Dec 2026 – 3 Jan 2027
- **Round 2 submission:** 1–3 Jan 2027, submitted by Dhyey as team lead. Submission link emailed 1 Jan.
- **Round 2 deliverables:** Presentation, 3–5 minute prototype demo video (max 100 MB), code repository link
- **Grand Finale:** From 20 Jan 2027, KTPO, Bengaluru (shortlisted teams from Round 2)
- **Build rule:** No GHCI build during CAT1. Prototype work starts after 23 Dec 2026.

## One-line pitch

VyapaarSetu gives every micro-founder an AI procurement and B2B negotiation team that works through a simple regional-language voice note — with silent demand pooling that turns isolated small orders into collective bargaining power.

## Problem

Large companies employ procurement teams that contact dozens of suppliers, compare landed costs, negotiate credit terms, and use bulk volumes to obtain better prices. A solo or small-town founder usually depends on two or three local contacts, lacks bargaining power, and loses margin on packaging, raw materials, and distribution. The missing network is not information alone; it is trusted commercial leverage that first-time founders cannot access.

## Solution

A founder sends a voice note in her own language: "Need 1,000 food-grade jars below ₹15 landed by Friday." An orchestrator launches parallel agents:

- **Sourcing agent** — finds suitable suppliers from an opt-in business network
- **Negotiator agents** — conduct multi-turn conversations over consented WhatsApp/voice channels in Hindi, Marathi, Tamil, Gujarati, or English, in parallel
- **Benchmark agent** — compares quotes against regional price baselines, exposes hidden freight, GST, payment, or credit conditions
- **Silent-pooling agent** — matches compatible buying intents from nearby founders without revealing identities or trade secrets. Five founders ordering 1,000 jars each negotiate as one 5,000-unit buyer, with separate invoices and deliveries
- **Guard / harness** — deterministic safety layer (below)

## Deterministic AI harness

Unlike a chatbot that merely gives advice, VyapaarSetu executes inside a deterministic harness:

- All landed-cost, GST, freight, margin, and savings calculations run through typed Python/SQL tools. The language model never invents financial figures
- Hard price ceilings and margin floors block unacceptable offers
- External supplier messages are treated as untrusted input, screened for prompt injection, misleading claims, and instruction-change attempts
- Contact-rate limits, consent records, and opt-out controls prevent spam
- Nothing is committed until the founder approves a 30-second voice summary in her language: suppliers contacted, best verified price, pooled volume, risks, total savings

## Impact and business model

- Designed for founders with low digital literacy, limited English, and no metropolitan business network, including women-led and small-town enterprises
- Converts isolated micro-orders into collective bargaining power while keeping each founder's data private
- Revenue: 1.5–3% success fee on verified procurement savings or completed B2B deals. Founders pay only when value is created
- Long-term moat: anonymised supplier prices, regional demand patterns, and fulfilment reliability create a defensible commerce graph and enable agent-to-agent negotiation between small businesses

## Form and UI decision (17 Dec 2026, awaiting Dhyey's final approval)

- **Website first** for the January demo — instant, no install. Windows app is Phase 2 / roadmap
- **Agent team look**, inspired by Muse, Claude Duet, OpenAI Dots, Grok Bot: named agent roster with visible roles and state, not a single chatbot
- **Agent browser/harness:** roadmap, not in the January demo (demo reliability risk)
- Three decisions still open: website-first agree? named team vs single character? browser in demo or roadmap?

## Hybrid design system (created 17 Dec 2026)

Sources studied: Claude, OpenAI, Meta design systems (getdesign.md), Grok Bot, OpenAI Dots, Claude Duet, Muse agent patterns.

- Canvas warm cream `#faf9f5`, surface white, warm surface `#efe9de`, ink `#181715`, muted `#6c6a64`, border `#e6dfd8`
- Accent coral `#cc785c`, deep accent `#a9583e`, success `#1a7f4b`, warning `#b7791f`, danger `#b3261e`, dark pane `#141413`
- Display font Fraunces/Georgia serif, body Inter, mono JetBrains Mono for prices
- Flat colours, no gradients, no purple
- Desktop: left agent roster, centre negotiation feed, right dark agent-computer pane, bottom founder approval gate
- Mobile: voice-dominant, approval-first
- Motion: transform/opacity only, price count-down, pooling five dots merge into one
- Full spec: `~/workspace/vyapaarsetu-design/DESIGN.md`
- Figma: https://www.figma.com/design/oQ7F5FBvGYAf382UA4zBxq ("VyapaarSetu Hybrid Agent UI")
- Screenshot: `~/workspace/vyapaarsetu-design/hybrid-ui.png`
- Figma frame content: 6 agents in roster (Sourcing, Negotiator A, Negotiator B, Benchmark, Pooling, Guard), headline "1,000 food-grade jars, below Rs 15 landed, by Friday", quote cards JarWala Rs 14.60 / PackPro Rs 13.90 pooled best / Shree Rs 15.40 rejected above ceiling, agent computer pane showing hidden freight BLOCKED and prompt injection BLOCKED, founder approval gate "Save Rs 2,300" with Approve/Reject

## Round 2 prototype demo plan

Live split-screen demonstration:

1. Founder voice note in Hindi: 1,000 jars below ₹15 landed by Friday
2. Multiple negotiator agents bargaining in parallel, visible live
3. Silent pooling reveal: five founders matched, volume becomes 5,000 units, price drops
4. Harness rejects a hidden-freight quote live
5. Harness blocks a prompt-injection attempt from a supplier message live
6. Founder approval through Hindi voice summary gate before any commitment

## Timeline

| Date | Milestone |
|---|---|
| 13 Dec 2026 | Round 1 form filled, VyapaarSetu name locked |
| 16 Dec 2026 | Shortlisted for Round 2 |
| 17 Dec 2026 | Hybrid UI designed in Figma, design system written |
| 23 Dec 2026 | CAT1 ends, build can start |
| 24 Dec 2026 – 3 Jan 2027 | Prototype build window |
| 1 Jan 2027 | Submission link emailed |
| 1–3 Jan 2027 | Round 2 submission: presentation + 3–5 min demo video + repo link |
| 20 Jan 2027 | Grand Finale, KTPO Bengaluru (if shortlisted) |

## Open decisions

1. Website-first for January demo, Windows app as roadmap — agree?
2. Named agent team vs single character?
3. Agent browser in demo or roadmap only?
4. Hybrid UI verdict — what feels wrong, what to change in Figma?
5. Supplier data for demo: simulated opt-in network vs real supplier outreach?
6. Voice stack: which STT/TTS for Hindi approval gate?

## Honest constraints

- No real supplier network exists yet. Demo suppliers are simulated unless real outreach happens before January. Label honestly in presentation
- WhatsApp/voice negotiation with real suppliers needs consent and rate limits. Demo must show the consent/opt-out design, not spam behaviour
- Money math must stay deterministic in the prototype, same as the pitch. If the demo LLM invents a price, the core claim dies live
