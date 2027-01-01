# VyapaarSetu release checks

Scope: private buying records, not a marketplace. /preview is disposable. Use /dashboard for manual quotes. An approval records intent only. Do not route real money through the test checkout.

## Before inviting buyers

- Run `node --test tests/procurement.test.mjs`, `pnpm exec tsc --noEmit` and `figma make verify-deploy`. Check `/`, `/login`, `/signup`, `/preview`, signed-out redirect and both mobile and desktop account flows.
- With two dedicated test accounts verify separate purchase lists, chat history, preferences and exports. Verify logout and re-login while the CMS is open. Exercise error recovery, concurrent tabs, stale edits and interrupted saves. Do not use customer data.
- Create 1,000 jars at ₹15. Enter ₹13 each, ₹400 freight and ₹500 tax. Expect ₹13,900 delivered, ₹1,100 below budget. Verify over-budget approval is unavailable. Approve, reload, check the PO draft, then record order, dispatch and receipt references. Check that a declined request stays closed.
- Under Account, save a non-sensitive buying preference. Reload and export. History snapshots retain at most 40 threads × 60 turns and have a 500,000-character JSON limit. Check the save indicator before leaving. Export before resolving a stale-history warning.

## External dependencies

Configure secrets through Make environment settings only. Google needs AUTH_SECRET, AUTH_GOOGLE_ID and AUTH_GOOGLE_SECRET plus registered preview and production callbacks. Test both redirects, consent cancellation, logout and return visits. Google and password identities are separate.

Restrict SERVICE_USER_ID to a test buyer. Configure one connector at a time; see workspace/services.ts for the required variables. Confirm the recipient for every email or WhatsApp test. Enable AI in Tools only with test data. Verify link consent, unsupported media, timeout and quota responses. The 100 daily reservations are per account, not a financial cap; set provider spending limits too. Review usage retention and rotate credentials before release.

## Launch blockers

Implement and validate account recovery and deletion, supplier verification, actual order transmission, pooled order contracts, payment reconciliation, refunds and billing before offering them. Establish retention and deletion policies, support contacts, privacy and commercial terms with legal review. Configure monitoring and alerts with sensitive data redaction, confirm backups and restoration with hosting provider, and run independent security, accessibility, concurrency and load reviews before public launch.
