# Compatibility and validation

| Environment | Evidence | Status |
|---|---|---|
| Self-hosted n8n 2.47.7 / connector 1.2.0 | Executions 3 and 5, VIKA production tenant, API key, real user signature, completion webhook, evidence, matching PDF hash | Passed on 2026-11-19 |
| TypeScript / connector 1.3.0 | Type checking, official `n8n-node build` and lint, automated connector tests | See release report; runtime validation is separate |
| n8n Cloud | No approved public listing yet | Not validated |
| Other n8n versions | Not exercised | Not claimed |
| OAuth2 consent, refresh and revocation in n8n | Production tenant VIKA, consent/read, execution 11 refresh and execution 22 denied after revocation | Passed; QA credential now needs reconnection |
| Create and Send / template composition and recovery | Executions 78 (expected scope failure), 81 (same agreement sent), 82 (repeat without sending again), 79 participant CRUD, 83 resend/reminder/deadline | Passed on 2026-11-25; see repository report |
| Automatic batch send / selective recovery | Production QA batch: two sent, one invalid; execution 90 queued only the corrected failed row; 91 queued zero for a completed row; 92 reused the batch | Passed on 2026-11-25; API batch audit actor fixed and deployed |
| Filled data, attachment/certificate metadata and additional filters | Production prefill in execution 95; reads and filters in 96/97 | Passed; binary/embedded extension described below |
| Public attachment APIs, embedded sessions, separate signature report | 37 connector tests, 26 API regressions; production executions 99–107 for request CRUD, invitation, upload/download hash, session issue/inspection/revoke, report binary, cleanup and connection check | Passed on 2026-11-25; API must include public-artifacts-api.js and new scopes |

| Post-signature lifecycle / human-approved AI writes | Executions 113–127: signed-source PDF/hash, due/expired/completed events, repeated renewal/reconciliation, Caio web approval and one write across two executions | Passed on 2026-11-25; API key, scoped companion APIs required |

Development uses pinned packages in `package-lock.json`. Run `npm ci --ignore-scripts`, `npm run typecheck`, `npm run build`, `npm run lint`, and `npm test`. The connector has no production npm dependencies besides the n8n host peer. Development dependencies include the official CLI and must be audited separately.

Do not run the entire development dependency tree inside the sandbox image. `Dockerfile.sandbox` copies only the compiled distribution and package metadata.

Obligation and renewal nodes require the server endpoints implemented in `contract-lifecycle-api.js`. They are not available on an existing server merely by installing the node package. Use `contracts:read` for consultation and `contracts:write` for obligation creation/update. The renewal output is a provisional plan for review, not a legal interpretation or an automatic renewal.
