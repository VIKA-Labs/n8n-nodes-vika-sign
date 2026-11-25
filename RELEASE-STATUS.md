# n8n connector release status — updated 2026-11-19

The current working package is 1.3.0. Strict TypeScript, the official build and lint pass; 19 connector tests and 6 lifecycle API tests pass. Remote executions 6/7 validated additional lifecycle, template and draft-batch operations; execution 8 passed a real OAuth PKCE read after browser login. See `../../docs/N8N_RELEASE_1_3_2026-11-19.md` for current evidence and remaining work. The older gate list below is historical and is superseded by that report where the status differs. External submission is deferred until functional completion as requested.

## Implemented in the workspace

- Configured HTTPS origin is used consistently by API key actions.
- OAuth requests include batch read/write scopes.
- Webhook trigger checks the signed raw body, timestamp age and repeated event IDs.
- Agreement actions cover draft update, participant list/update/remove, authentication, fields, invitation resend, deadline extension, cancellation and voiding, in addition to the earlier actions.
- Participant creation accepts phone, CPF and signing order.
- Long idempotency keys are rejected instead of silently truncated.
- Focused automated tests, English package README and packaging dry run are available.
- List actions expose page size, offset and automatic pagination up to 10,000 records.
- Visual template values/roles and batch input items, retry for safe calls, PDF hash check, six importable starter workflows, and a read-only AI lookup node are implemented in version 1.2.0 and deployed to the remote n8n sandbox.

## Release gates still open

1. **Runtime validation:** the package is installed in a remote self-hosted n8n 2.47.7 sandbox. Both nodes load, an API key for the VIKA production tenant passes n8n's credential test, and a read-only workflow completed successfully. OAuth consent/refresh, both webhook URL modes, challenge response, raw body, signed events, restart, and deactivation remain to be tested. See `../../docs/N8N_HOMOLOGACAO_REMOTA.md`.
2. **API end-to-end:** the API-key agreement cycle passed on 2026-11-19: create, participant, email send, real signature, authenticated completion webhook, evidence and matching final PDF SHA-256 (n8n executions 3 and 5). See `../../docs/N8N_CICLO_COMPLETO_2026-11-19.md`. Each remaining lifecycle action, OAuth and batch operation still needs its own live validation.
3. **n8n verification readiness:** migrate the node source to TypeScript and current n8n node scaffolding, run the official community package scan and UX checks, and fix findings. The current syntax check is not equivalent.
   A local attempt to run `npx @n8n/scan-community-package ./` failed while resolving the unpublished package (`Cannot read properties of undefined (reading 'latest')`); this is not a passing scan.
4. **Public source and provenance:** publish the package from a public GitHub repository using GitHub Actions with npm provenance and matching package metadata. The configured workspace remote is Azure DevOps, so a public GitHub repository cannot be inferred from it.
5. **External review:** submit the published package to the n8n Creator Portal and wait for approval before claiming verified status or n8n Cloud availability.
6. **Expansion backlog:** visual template fields and roles, batch input items, bounded safe retry, PDF hash check, and importable workflows are implemented but need live operation tests with disposable production-tenant records. Obligations/renewals require a stable public API and scope model; currently only contract data with risk fields is available through the read-only lookup. Cross-system archive and AI approval workflows still require design and validation. See `../../docs/ESTUDO_N8N_CONCORRENCIA_2026-11-16.md`.

These gates are explicit to prevent the source package from being mistaken for a production or verified integration.
