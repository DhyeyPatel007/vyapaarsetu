# VyapaarSetu — Complete Project Brief A-Z

## 1. What it is
- AI procurement and B2B negotiation team for micro-founders.
- Founder sends regional-language voice note. Agents source, negotiate, benchmark, pool demand.
- Silent demand pooling: small orders combine for bargaining power, identities hidden, separate invoices/deliveries.
- Nothing commits without founder approval.
- Event: GHCI 27, PS1 Founder's Edge. Team TEAM SON: Dhyey Patel lead, Kartikey Singh, Khushi Purwar.
- Round 1 shortlisted 16 Dec 2026. Prototype window 17 Dec 2026–3 Jan 2027. Build starts after CAT1 ends 23 Dec.

## 2. Problem
- Large companies have procurement teams, dozens of suppliers, bulk pricing, credit terms.
- Solo/small-town founder depends on 2–3 local contacts, no bargaining power.
- Loses margin on packaging, raw materials, distribution.
- Hidden costs: freight, GST, payment/credit conditions not visible in quoted price.
- Missing thing is trusted commercial leverage, not information alone.

## 3. Who it is for
- Micro-founders, solo founders, small-town and women-led enterprises.
- Low digital literacy, limited English, no metropolitan business network.
- Example: food brand founder needing 1,000 food-grade jars below ₹15 landed by Friday.
- Later: any small business buying repeat inputs.

## 4. How it works — user journey
1. Founder sends voice note in Hindi/Marathi/Tamil/Gujarati/English: item, quantity, max landed price, deadline.
2. System confirms understanding in same language: item, qty, ceiling, deadline.
3. Sourcing agent finds suitable suppliers from opt-in network.
4. Negotiator agents contact suppliers in parallel on consented WhatsApp/voice channels.
5. Benchmark agent compares quotes vs regional baselines, exposes hidden freight/GST/credit traps.
6. Pooling agent matches compatible intents from nearby founders silently. 5 × 1,000 = 5,000-unit negotiation, separate invoices.
7. Guard/harness checks ceilings, margin floors, injection, consent, rate limits.
8. Founder gets 30-second voice summary: suppliers contacted, best verified price, pooled volume, risks, total savings.
9. Founder approves or rejects. Only then commitment happens.
10. Order, invoice, delivery tracked per founder separately.

## 5. Agent team roles
- **Orchestrator:** breaks voice intent into tasks, launches agents, tracks state.
- **Sourcing:** finds suppliers matching item, location, quantity, deadline.
- **Negotiator A/B/...:** parallel multi-turn supplier conversations, regional languages.
- **Benchmark:** landed-cost comparison, regional baseline, hidden-cost detection.
- **Silent Pooling:** matches buying intents, hides identities/trade secrets.
- **Guard/Harness:** deterministic safety, ceilings, injection screening, consent, approval gate.

## 6. Core functionality
VyapaarSetu is not a chatbot. It is a visible agent team with its own browser, its own computer, a desktop app, and a website. Founder sees agents working, checks proof, approves before anything commits.

### 6.1 Agent Browser
- Agents browse supplier websites and catalogue pages like a human buyer: open page, read product, quantity slabs, price, freight, GST, delivery time, payment terms.
- Extract structured quote fields, compare across suppliers side by side, flag missing/hidden costs.
- Every extracted price carries screenshot proof shown in the agent-computer pane: page, highlighted price, timestamp, source link.
- Browser agent only reads and extracts. It never places an order, never pays, never commits. Human approval gate before any commitment.
- Respect site terms, rate limits, login walls. No scraping behind paywalls, no bypassing access controls, no contacting suppliers who have not consented to outreach.
- GHCI demo scope: browser-agent flow shown on simulated/labelled supplier pages inside the demo, screenshot proof visible. Real supplier browsing only with consent and site permission, not overpromised for January.

### 6.2 Agent Computer / Harness
- Visible agent workspace: dark agent-computer pane showing what agents are doing right now, not a black box.
- Live feed: sourcing, browsing, negotiating, benchmarking, pooling, each step timestamped.
- Deterministic money math: landed cost, GST, freight, margin, savings calculated by typed Python/SQL tools only. LLM talks, never calculates.
- Hard ceilings and margin floors: offer above founder ceiling or below margin floor is rejected automatically, reason shown.
- Injection screening: supplier messages and web pages are untrusted input. Prompt injection, instruction changes, fake urgency blocked and logged.
- Consent and rate-limit checks before any supplier contact. Opt-out honoured.
- Audit log: who was contacted, which page was read, what was quoted, what was blocked, what founder approved. Every number traceable to inputs.
- Approval gate pinned: voice summary, Approve/Reject, nothing commits before founder approval.

### 6.3 Windows App
- Desktop companion for founders who work on a laptop/PC all day.
- Agent-team look inspired by Muse / Claude Duet style: named agents, live roster, agent-computer pane, approval gate always visible.
- Voice input button dominant: speak intent in regional language, get voice summary back.
- Notifications: quote arrived, pooling matched, approval needed, delivery update. Approval can be done from notification.
- Same account, same agents, same audit log as website. Start on phone/website, approve on desktop.
- GHCI scope: Windows app prototype/roadmap if time permits after website demo is solid. Do not let desktop packaging eat demo time.

### 6.4 Website
- Demo surface for GHCI January: public link, no install, judges open and run.
- Full flow: voice/text intent, agent roster, negotiation feed, agent browser proof, quote cards, pooling reveal, harness blocks, approval gate.
- Mobile-responsive: voice button and approval card first on phone.
- Honest labelling: simulated supplier network/pages labelled in UI, presentation, video, README.

### 6.5 MVP for GHCI demo
- Voice/text intent input, Hindi example end-to-end.
- Agent roster with live state: idle, working, needs-you, done.
- Parallel negotiation feed, visible live.
- Agent browser extracting prices from simulated supplier pages, screenshot proof in agent-computer pane.
- Quote cards: mono price, landed-cost breakdown, trap flags.
- Silent pooling reveal: five founders, 5,000 units, price drop.
- Harness rejects hidden-freight quote live.
- Harness blocks prompt-injection supplier message live.
- Founder approval gate: voice summary, Approve/Reject, nothing commits before.
- Savings calculation shown, deterministic.
- Simulated supplier network, labelled honestly.

## 7. Functionality — roadmap after GHCI
- Real opt-in supplier network, real WhatsApp/voice negotiation with consent.
- Real agent browsing of consenting supplier sites, with screenshot proof and audit log.
- Windows app full release, voice-first mobile app.
- More languages.
- Payments, invoices, delivery tracking, dispute handling.
- Supplier reliability scores, anonymised price graph, regional demand patterns.
- Agent-to-agent negotiation between small businesses.
- Revenue: 1.5–3% success fee on verified savings/completed deals. Pay only when value created.

## 8. Tech stack proposal
- **Frontend:** website demo surface for GHCI, no install, React/Next.js or plain fast web app, mobile-responsive. Windows app prototype after website demo is solid, same backend/API.
- **Backend:** Python API, typed tools for money math, SQL database for suppliers/quotes/pooling/consent.
- **Agents:** LLM orchestration with tool calling. LLM talks, never calculates money.
- **Money engine:** deterministic Python/SQL: landed cost = price + freight + GST + charges; savings, margin floors, ceilings.
- **Voice:** STT for intent, TTS for approval summary, Hindi first. Stack decision open.
- **Channels:** WhatsApp/voice in roadmap with consent; demo uses simulated supplier replies inside UI.
- **Safety:** input screening for injection, rate limits, consent records, opt-out, audit log.
- **Deploy:** public demo link + GitHub repo. No secrets in repo.

## 9. UI / design
- Warm cream canvas `#faf9f5`, white surface, ink `#181715`, coral accent `#cc785c`, success green, warning amber, danger red, dark pane `#141413`.
- Flat colours, no gradients, no purple, no generic cards.
- Display Fraunces/Georgia serif, body Inter, mono JetBrains Mono for prices.
- Desktop: left agent roster, centre negotiation feed, right dark agent-computer pane, bottom approval gate.
- Mobile: voice button dominant, approval card first.
- Motion: transform/opacity only, price count-down, five pooling dots merge into one.
- Figma: https://www.figma.com/design/oQ7F5FBvGYAf382UA4zBxq
- Spec: `DESIGN.md`, screenshot `hybrid-ui.png` in same folder.

## 10. What we need to give — GHCI Round 2 submission
- **When:** 1–3 Jan 2027. Submission link emailed 1 Jan 2027.
- **Who submits:** Dhyey Patel, team lead.
- **Deliverable 1:** Presentation — problem, solution, demo screenshots, pooling, harness, impact, business model, roadmap, honest simulated-data label.
- **Deliverable 2:** Prototype demo video, 3–5 minutes, max 100 MB.
- **Deliverable 3:** Code repository link, public/working, README with setup, demo link, honest scope.
- **If shortlisted:** Grand Finale from 20 Jan 2027, KTPO, Bengaluru.

## 11. Timeline day-by-day, after CAT1
- **23 Dec 2026:** CAT1 ends. Rest, decide open questions same evening.
- **24 Dec:** Lock scope, stack, repo, data model, simulated suppliers, design tokens in code.
- **25 Dec:** Core UI: roster, feed, quote cards, approval gate. Money engine with tests.
- **26 Dec:** Agent flow: intent → sourcing → negotiation simulation → benchmark → pooling.
- **27 Dec:** Guard/harness: ceiling reject, hidden freight, injection block, audit log.
- **28 Dec:** Voice: Hindi intent input + approval summary. Polish UI, mobile view.
- **29 Dec:** End-to-end demo run, fix breaks, seed perfect demo scenario, README.
- **30 Dec:** Presentation draft, demo script rehearsal, record first video cut.
- **31 Dec:** Final polish, video re-record, compress under 100 MB, repo cleanup.
- **1 Jan 2027:** Submission link arrives. Check format, upload early if ready.
- **2 Jan:** Buffer day, fix upload/format issues, team review.
- **3 Jan:** Final submission deadline. Submit by Dhyey, screenshot proof, verify links open.

## 12. Team roles
- **Dhyey Patel, lead:** product decisions, agent/harness logic, demo, submission, presentation lead.
- **Kartikey Singh:** backend/data, supplier simulation, money engine support, repo quality.
- **Khushi Purwar:** UI polish, presentation design, demo script, user story, testing.
- Roles adjustable by team agreement, submission owner fixed: Dhyey.

## 13. Demo script, 3–5 minutes
1. **0:00 Problem:** founder alone, 2–3 contacts, margin loss. One line.
2. **0:30 Voice note:** Hindi, 1,000 jars below ₹15 landed by Friday.
3. **1:00 Agents live:** roster lights up, agent browser opens supplier pages, screenshot proof in agent-computer pane, negotiators in parallel, quotes arrive.
4. **1:45 Pooling reveal:** five founders matched silently, 5,000 units, price drops to ₹13.90.
5. **2:30 Harness:** hidden-freight quote rejected, injection message blocked, live.
6. **3:15 Approval:** Hindi voice summary, savings ₹2,300, founder approves.
7. **3:45 Close:** separate invoices, privacy kept, success-fee model, roadmap, honest simulated label.

## 14. Data — simulated vs real, honest labelling
- No real supplier network exists yet.
- Demo suppliers/quotes are simulated opt-in network unless real outreach happens before January.
- Presentation, video, README must label simulated data clearly.
- Never claim real suppliers, real orders, or real savings from demo.
- Real path: opt-in supplier onboarding, consent records, verified quotes.

## 15. Money math rule
- All landed-cost, GST, freight, margin, savings calculations: typed Python/SQL tools only.
- LLM never invents financial figures. Ever.
- Hard price ceilings and margin floors block unacceptable offers automatically.
- Every number in UI traceable to calculation inputs.

## 16. Safety, consent, ceilings
- Supplier messages = untrusted input. Screen prompt injection, misleading claims, instruction changes.
- Contact only consented channels. Rate limits, opt-out controls, consent records. No spam behaviour.
- Founder identity, intent, trade secrets hidden during pooling.
- Nothing commits without founder approval gate.
- Audit log: who was contacted, what was quoted, what was blocked, what was approved.

## 17. Risks
- Demo LLM invents price → core claim dies. Mitigation: deterministic money engine, seeded scenario.
- Voice stack fails live → recorded voice fallback, text input backup.
- Scope creep: core features are browser/harness/Windows app/website, but GHCI January demo is website + agent-computer pane + labelled browser simulation first. Windows packaging must not eat demo time.
- Simulated data judged weak → label honestly, show real-network onboarding plan.
- Time clash: CAT1 till 23 Dec, AirCatch 26 Dec, submission 1–3 Jan. Mitigation: lock scope 24 Dec, buffer 2 Jan.
- Supplier consent/WhatsApp policy → demo simulated, real version consent-first.

## 18. Open decisions
1. GHCI demo order confirmed: website + agent-computer pane + labelled browser simulation first, Windows app prototype only if time — agree?
2. Named agent team vs single character?
3. Agent browser demo pages: simulated supplier pages built by us, or any real public page with permission? Recommendation: simulated/labelled for January.
4. Hybrid UI verdict: what feels wrong, what changes in Figma?
5. Supplier data: simulated only, or any real outreach before January?
6. Voice stack for Hindi STT/TTS?

## 19. Success criteria
- Working end-to-end demo: voice intent → agents → pooling → harness blocks → approval.
- Money numbers deterministic and traceable, zero invented figures.
- Video 3–5 min, under 100 MB, clear story, pooling + harness moments land.
- Presentation + repo link submitted 1–3 Jan by Dhyey, links verified open.
- Honest simulated labelling everywhere.
- Stretch: shortlisted for Grand Finale, 20 Jan 2027, KTPO Bengaluru.
