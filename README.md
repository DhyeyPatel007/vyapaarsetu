# VyapaarSetu

An AI sourcing team for micro-founders in India. The founder sends a
regional-language voice note ("1,000 food-grade jars, below Rs 15 landed,
by Friday"); six agents work in parallel — Lead, Sourcing, Negotiator,
Pooling, Benchmark, Guard — and the founder approves before anything
happens.

Key ideas: silent demand pooling (5 x 1,000 negotiated as 5,000 with
separate invoices and hidden identities), deterministic typed money math
(never an LLM), hard price ceilings, hidden-charge blocking, and a
30-second voice approval gate.

GHCI 27 Round 2 prototype. Design and briefs live in `docs/`.

## Services

| Service | Provider |
|---|---|
| Cloud browser + live view | Hyperbrowser |
| Database / CMS | Neon Postgres + Payload |
| Frontend + backend | Next.js |
| LLM agents | OpenAI-compatible, team key |
| Voice transcription | Whisper API |
| WhatsApp negotiation | WhatsApp Business API |
| Email / invoices | Resend |
| Payments | Razorpay test mode |
| Auth | NextAuth, Google + password |

Env vars (set in hosting, never commit): `HYPERBROWSER_API_KEY`,
`APP_OPENAI_API_KEY`, `WHISPER_KEY`, `RESEND_API_KEY`, `RESEND_FROM`,
`INVOICE_TO`, `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_ID`, `WHATSAPP_TO`,
`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `AUTH_SECRET`,
`AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `SERVICE_USER_ID`,
`NEXT_PUBLIC_SITE_URL`. `DATABASE_URL` and `PAYLOAD_SECRET` required.

Checks: `node --test tests/procurement.test.mjs`, `pnpm exec tsc --noEmit`.
See `RELEASE.md` before inviting buyers. Approval records intent only;
do not route real money through the test checkout.
