# Changelog

## 1.3.2 — 2026-12-17

- Documented per-organization OAuth2 setup: VIKA owners/admins register each n8n instance to obtain a tenant-bound public PKCE client ID; each n8n user then connects their own VIKA account.
- Documented npm Trusted Publishing with stage-only permission. No functional changes.

## Unreleased — identity boundaries and n8n verification language, 2026-12-01

- Clarified that the VIKA API key/OAuth principal, not the n8n execution user, determines API audit identity and tenant scope; documented credential-sharing controls and per-user credential setup.
- Kept node, credential, help, error, and package documentation text English-only to meet n8n's verified community-node policy.
- Documented the current n8n verification policy, provenance publishing requirements, and external release gates.

## Unreleased — post-signature lifecycle, 2026-11-25

- Added obligation and contract deadline events, scheduler reconciliation and idempotent renewal review tasks.
- Added PDF/hash verified risk evidence with page/excerpt references; unlocated extracted risks do not contribute to the score.
- Added AI-only scoped request/status/execute operations with human web approval, exact argument/source/credential binding and execution audit.
- Production n8n executions 113–127 validate events, repeat reconciliation, human approval and a single idempotent obligation write. See the post-signature report for evidence and limits.

## Unreleased — public attachment and embedded APIs, 2026-11-25

- Added request/file management for participant attachments, binary upload/download and SHA-256 verification.
- Added embedded session issuance, inspection and revocation using explicit scopes and tenant-approved origins.
- Added separate signature/evidence report PDF download for completed agreements; does not issue an ICP certificate.
- Companion API registers embedded:write and attachments:read/write, preserves existing file validation/storage and records API uploader attribution. Embedded sessions are consumed after completion; view-only sessions cannot verify app tokens.

## Unreleased — remaining public-API features, 2026-11-25

- Added Get Filled Data, participant/request-filtered attachment metadata and final-PDF/certificate metadata views.
- Added batch/tag/participant-email/creation-date agreement filters applied after complete API pagination.
- Documented prefilled values in field JSON, the difference from participant answers, and the public API limits for embedded signing, attachment binaries and standalone certificate downloads.

## Unreleased — batches, 2026-11-25

- Batch item outcomes now recognize API statuses sent/draft as successful and expose separate sent/draft/invalid flags.
- Selective retry validates an array of unique non-empty IDs before sending; `[]` explicitly means all failed rows.
- Fixed the companion batch worker's system audit actor: API-created batches have no user ID and must not pass the string `bulk` into a UUID audit column.

## Unreleased — sending and recovery, 2026-11-25

- Create and Send now supports published templates, merge values, participant role bindings, authentication and fields bound by participant/document index.
- Recovery reads the current agreement after idempotent creation and returns an already sent/signed agreement without applying draft-only changes or sending again.
- Resend Invitation can explicitly send a reminder. Automatic cadence remains a separate reminder-policy operation.
- Production QA: partial send failure with restricted scope, recovery on the same agreement and participant, repeated completion without another invitation, participant CRUD, resend/reminder and deadline extension. See the sending homologation report for execution IDs and limits.

## Unreleased — authentication and webhook homologation, 2026-11-25

- Added an encrypted credential override for coordinated webhook signing-secret rotation.
- Companion API supports zero overlap and immediately revokes all previous active/retiring secrets.
- Verified production OAuth renewal/revocation, tenant-boundary rejection and database row isolation, temporary URL delivery/removal, endpoint deletion/re-registration, HMAC failures and deduplication across a real n8n replica restart.
- Added regression tests for the credential override, zero overlap, tenant-scoped webhook access and blocking later events until an earlier delivery recovers. See the repository homologation report for evidence and limits.

## 1.3.0 — 2026-11-19

- Migrated node and credential sources to strict TypeScript and the official n8n build/lint tooling.
- Added Create and Send with explicit approval and per-stage idempotency, plus a read-only sending preview.
- Added PDF Base64 input, document addition/replacement, workflow settings and reminder-policy configuration.
- Added visual document fields with normalized coordinates and bounds checks; dynamic template, merge-key and role menus.
- Added external-reference/status/template agreement filters, batch item outcomes and webhook management.
- Added obligation list/get/create/update and a provisional renewal-plan operation; the companion VIKA API enforces tenant scope and contract permissions.
- Added trigger filters by resource/workspace and dynamic event catalog; retained webhook state when deletion fails.
- Added twelve inactive workflow examples, migration guidance, compatibility records and an Azure DevOps review-artifact pipeline.
- API-key signature cycle verified in n8n executions 3/5. Additional lifecycle operations verified in execution 6; coordinate regression validation recorded separately.
- Public publication/submission and OAuth live validation remain separate release gates.
