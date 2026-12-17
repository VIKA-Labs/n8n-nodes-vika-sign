# VIKA Sign for n8n

This community package connects n8n workflows to the VIKA Sign API. It contains an action node, a webhook trigger and a read-only AI lookup node.

## Current status

The package is source code for private installation and validation. Public npm publication, n8n Cloud availability, and n8n verification have not been completed.

The project operates a self-hosted n8n homologation instance connected to the VIKA production tenant with a read-only API key. See [remote homologation](../../docs/N8N_HOMOLOGACAO_REMOTA.md) for access, scope, and the tests already run.

Version 1.3.0 adds Create and Send with explicit approval and per-stage idempotency, a sending preview, PDF Base64 input, document addition/replacement, workflow/reminder configuration, normalized visual fields, dynamic template variables/roles, external-reference filters, batch item outcomes, webhook management, obligations and provisional renewal plans. The API-key signature cycle and the separate obligation/renewal workflow have been exercised in the remote n8n against VIKA production. See [compatibility](COMPATIBILITY.md) for the scope of validation.

Visual field coordinates are fractions of the page between 0 and 1: for example, `x=0.1`, `y=0.2`, `width=0.3`, `height=0.1`. Fields that exceed page bounds are rejected before the request.

## Installation for self-hosted testing

Install this directory as a local npm package in a disposable n8n instance, or package it for a private registry. Configure an API key or OAuth2 credential in n8n. The API key credential defaults to the production origin `https://sign.vikasign.com`; actions use its configured origin. OAuth2 targets `https://sign.vikasign.com` and uses PKCE.

The credential determines the organization. Do not put a tenant ID into workflow parameters.

### Connecting with OAuth2 (recommended)

Each VIKA organization registers its own n8n instances; there is no shared client ID.

1. In VIKA Sign, an owner or admin opens **Administration → Apps and integrations → VIKA Sign for n8n → Configure deployment**, enters the n8n address (self-hosted or n8n Cloud, for example `https://n8n.example.com`) under **Connect n8n instances with OAuth**, and copies the generated client ID (`vka_n8n_…`). The redirect URL is registered as `<n8n address>/rest/oauth2-credential/callback`; HTTPS is required except on localhost.
2. In n8n, create a **VIKA Sign OAuth2 API** credential, paste the client ID, leave the client secret empty and select **Connect my account**. The client is public and uses PKCE.
3. The first connection must be made by an owner or admin, which authorizes the organization for the requested scopes. Afterwards each n8n user connects their own VIKA account, so API audit records the user who connected the credential.

The client only accepts users from the organization that registered it. Removing the instance in VIKA revokes every access and refresh token issued through it. The API key credential remains available for server-to-server use.

### User identity and tenant isolation

VIKA authorizes each request using the identity behind the configured API key or OAuth grant. n8n does not automatically pass the user who clicked **Execute** to VIKA. If audit attribution must identify each VIKA user, create one API credential per user with that user's VIKA-issued key, or connect a separate OAuth credential as that user. OAuth is preferred for personal delegated access. Never reuse a personal key as a shared team credential.

An n8n administrator must restrict who can view, edit, share, and execute workflows that use a credential, using the access controls available in that n8n deployment and plan. Anyone allowed to run a workflow with an embedded shared credential may cause requests to execute as that credential's VIKA identity. VIKA still enforces tenant and resource permissions server-side; a workflow parameter cannot switch the credential's tenant. For AI-approved writes, `approverUserId` is a separately verified VIKA human approver and does not change the API caller identity.

### Language and verification

The node interface, credentials, error/help text, and package documentation are maintained in English to comply with n8n's verified community-node requirements. The n8n instance locale can translate n8n's own interface, but does not translate this package's node labels or VIKA-provided values. Keep submitted package documentation and UI text in English.

## Nodes

**VIKA Sign** supports agreements, participants, acceptances, batches, templates, contracts, evidence, webhook deliveries, and an executive report. Agreement operations include creating and updating a draft, managing participants, setting authentication and fields, sending, resending invitations, extending the deadline, cancelling, and voiding. The final PDF is returned as n8n binary data. The action node is available in ordinary workflows; the separate read-only lookup node is the AI tool.

**VIKA Sign Trigger** registers a webhook when activated and removes it when deactivated. It validates the HMAC over the original request body and rejects timestamps more than five minutes from the local clock. It ignores repeated event IDs for up to 24 hours, retaining at most 1,000 IDs in workflow static data. This cache is not a durable cross-instance deduplication store; downstream writes should also be idempotent.

**VIKA Sign Lookup** exposes only read operations for agreements, contracts (including their existing risk fields), templates, and the executive report. It can be attached to an n8n AI Agent. The main VIKA Sign node is not exposed as an AI tool, so an agent cannot invoke its write or send operations through that interface. Workflow editors can still add the main node as a normal step.

Template preview and apply offer visual merge values and role bindings; JSON remains an advanced input mode. Batch creation accepts incoming n8n items, each with a unique `itemKey`, or a JSON array. The default batch setting rejects the entire batch when any row fails server validation, and sending remains off unless selected explicitly.

With batch sending enabled, creation returns a queued batch; inspect it later to verify actual delivery. **List Items** preserves each row's `itemKey`, ID, envelope ID, attempts and errors, and distinguishes `sent`, `draft`, `failed` and `invalid`. `successful` means a row finished as sent or draft; use `sent` to require automatic sending. With Reject Invalid disabled, invalid rows remain separate while valid rows run.

To recover selectively, correct the cause on the failed draft, then use **Retry Failed Items** with an array of item IDs such as `["failed-item-id"]` and an idempotency key for that retry request. Only failed rows matching those IDs are queued. An empty array requests all failed rows; invalid rows are not retried by this action and require corrected input in a new batch. Repeating a completed batch creation with its original key returns the existing batch. Keep item keys and request keys stable when retrying unchanged requests.

The request helper retries HTTP 429, 502, 503, and 504 or selected connection failures up to twice more for reads and writes carrying an idempotency key. It does not retry writes without a key. Final PDF downloads calculate SHA-256 and reject a mismatch with the hash returned by VIKA Sign.

Twelve importable starting workflows are in [`workflows/`](workflows/). They are inactive by default. Add credentials, replace placeholder IDs and keys, and review recipients before enabling any trigger or send step. The batch example expects upstream items such as spreadsheet rows; replace its Manual Trigger with the relevant data source. The completion workflow returns evidence and the final PDF for an archive node that you choose; it does not send the document to third-party storage by itself. The risk workflow returns a compact contract risk summary without the full contract body. The repository examples use `CUSTOM.*` for the private sandbox; run `node scripts/prepare-workflows.cjs <output-directory>` to prepare community-package node IDs. See [migration](MIGRATION.md).

The trigger supports resource and workspace filters. Set the agreement ID for a narrowly scoped test; an empty resource filter receives all selected events in the credential's tenant. Secret rotation must be coordinated with the receiving workflow before the overlap expires.

For coordinated rotation, use a dedicated credential for each trigger. The optional password field **Webhook Signing Secret** overrides the registration secret and is stored encrypted by n8n. Leave it empty for automatic registration. After rotating the endpoint, copy the returned secret into this field; never place it in workflow parameters or execution output. The API accepts `overlapHours: 0`, which immediately revokes all previous active and retiring secrets. Deliveries during the update may fail and need retry/replay. Clear the override before deleting/recreating the endpoint or switching between test and production URL listeners, because each registration creates a different secret.

The API assigns sequences per envelope and holds later deliveries while an earlier delivery is pending or retrying; a terminal dead letter releases that hold. There is no global order across envelopes, and manual replay can arrive later. The trigger preserves sequence metadata; it does not reorder parallel downstream executions. Use `sequenceScopeId`, `sequence` and an idempotent downstream store when applying ordered state changes.

List operations expose page size and offset, plus a Fetch All option. Fetch All requests up to 100 pages of 100 records each and fails if that limit is exceeded.

## Example workflow

1. Read a PDF from a storage node and pass its binary field to **VIKA Sign → Agreement → Create Draft**.
2. Add each participant with **Add Participant**. Use a different idempotency key for each participant.
3. Configure authentication and fields if needed, then **Send**.
4. In a second workflow, use **VIKA Sign Trigger → `envelope.completed`**.
5. Fetch the final PDF and evidence package, then archive them with your storage node.

An idempotency key must contain 8–200 characters. Reuse the same key only when retrying the same operation. Operations that support idempotency expose a required key parameter. Some update endpoints do not implement server-side idempotency; workflows should avoid blindly retrying those writes.

**Create and Send** accepts a PDF or a published template. For a template, enter merge values as a JSON object and provide one participant per unique Template Role Key. The template supplies the signing order and document settings. Required authentication methods are configured before sending. Optional Composition Fields replace the complete template field set; use zero-based `participantIndex` and `documentIndex` to bind each field to the newly created records, plus page and normalized coordinates. Leave the field array empty to preserve template fields. For example: `[{"type":"signature","participantIndex":0,"documentIndex":0,"page":1,"x":0.1,"y":0.5,"width":0.35,"height":0.1,"required":true}]`.

On a partial failure, keep the document, participants, configuration and idempotency key unchanged. Resolve the reported failure and rerun after other edits to the agreement have finished. The node reuses the creation and participant keys, reads the current agreement, and returns an already sent/signed agreement without sending again. Authentication and field configuration can be reapplied to a draft during recovery. A cancelled or otherwise non-draft agreement is not resumed. This recovery flow requires `agreements:read` as well as write/send scopes, and template access for template composition.

**Resend Invitation** also offers a Reminder notification purpose. Both use the participant send endpoint and an idempotency key. Configure automatic reminder cadence separately with **Configure Reminders** on an active agreement; sending a manual reminder does not by itself configure the scheduler.

**Get Filled Data** returns merge values, configured document values and participant answers separately. Optional Participant Filter ID narrows the output. Configure prefilled values through Set Fields JSON or Composition Fields JSON using a `value` property; participant answers remain in `fieldValues` after signing. A prefilled value is not evidence that someone signed or confirmed it.

**List Attachment Metadata** reads attachment requests and file metadata already returned by the public agreement API, with participant/request filters. Empty requests are retained. It does not upload or download attachment bytes. **Get Certificate Metadata** returns available final-PDF metadata and public certificate information; missing certificate data is returned as null. This does not validate certificate trust or revocation, and it does not issue a certificate.

Agreement lists support the API's query, status, external reference and source-template filters. Additional Filters provide batch ID, exact tag, participant email and an inclusive creation-date range. Those additional predicates run in n8n after fetching all API pages (even when Fetch All is disabled), using the same 10,000-record limit; narrow the API query for large tenants.

The companion public API now supports **Create/Get/Revoke Embedded Session**, **Create/List/Update/Delete Attachment Request**, **Upload/Download/Delete Attachment**, and **Download Signature Certificate**. These operations require the new server endpoints deployed alongside the plugin; installing the node alone does not upgrade a VIKA server.

Attachment reads require `attachments:read`; writes require both `attachments:write` and `agreements:write`. Create request and upload require idempotency keys. Upload accepts binary input or canonical Base64, validates the detected file type and request limits, uses the configured scan pipeline and secure storage, and records the API caller as uploader. Requests are edited only in draft; files are changed only while the participant is invited on an active agreement. Downloads verify SHA-256 before emitting n8n binary data.

Embedded session operations require `embedded:write`; issuance also requires `agreements:send`, the EMBEDDED_SDK entitlement, an invited participant on a sent agreement, and an exact HTTPS origin already authorized in the tenant security policy. A session contains only the chosen participant/agreement and actions, expires using the server TTL, can be revoked, and is marked used after completion. A view-only token cannot authenticate or sign. Issuance does not sign for the participant. Treat the returned URL/token as a temporary credential and restrict saved execution data.

Download Signature Certificate requires `agreements:read` and a completed agreement. It emits a separate PDF signature/evidence report with its hash and package hash. It does not issue an ICP certificate or replace certificate-chain/revocation validation. Get Certificate Metadata continues to describe the cryptographic certificate only when one actually exists.

For OAuth, add the required scopes to the application's allowed scopes and reconnect the n8n credential with consent for those scopes. Existing read-only OAuth clients are not granted the new permissions automatically.

## Post-signature lifecycle and approved AI writes

Use **Contract → Risk With Evidence** to retrieve provisional risk and source references. The API rereads the stored PDF, verifies its SHA-256 and relocates excerpts to pages. `source.readVerified`, `locatedCount` and null locators distinguish verified locations from unavailable evidence. Unlocated extracted risks are excluded from this score. This is reviewable triage, not a legal conclusion; OCR is not performed by this operation.

**Renewal → Prepare Review Task** creates one review task per contract/end date, including the notice deadline. **Post-Signature Lifecycle → Reconcile Contract** emits due/overdue obligations and expiring/expired contract events. The existing server scheduler also reconciles them. These operations prepare decisions and reminders; they do not extend contractual terms or execute signatures. Reads need `contracts:read`; reconciliation and preparation need `contracts:write`.

The trigger supports `obligation.created`, `obligation.updated`, `obligation.completed`, `obligation.due`, `obligation.overdue`, `contract.expiring`, `contract.expired` and `renewal.review_due`. Resource filters use the obligation ID for obligation events and contract ID for contract/renewal events. Persist the event ID and lifecycle event key downstream for deduplication; delivery is at least once, without global ordering across resources.

For AI use, provision a dedicated **ai:write-only** credential without `contracts:write`. Use **AI Approved Write → Request Approval** with the exact operation JSON, then have the designated human open the returned URL in their VIKA web session. Keep the original JSON unchanged and use **Get Approval Status**, followed by **Execute Approved Write** after approval. Supported operations are `obligation.create`, `obligation.update` and `renewal.prepare`. The five-minute approval binds the tenant, credential, authorized human, source revision and exact arguments. Payload or source changes require a new request. The execution is audited and retries with the same key return the original result. If a process fails after consuming approval but before persisting the write, inspect the state and request fresh approval before another attempt.

Example reviewed JSON:

```json
{"operation":"obligation.create","approverUserId":"USER_ID","idempotencyKey":"UNIQUE_OPERATION_KEY","payload":{"contractId":"CONTRACT_ID","title":"Review the renewal notice","dueAt":"2026-12-01T12:00:00Z"}}
```

The main write node is not an AI tool. The lookup node exposes read-only risk evidence. Giving an AI credential unrestricted native write scopes would bypass this governed route and is outside this approval guarantee. Examples 13–15 are inactive and contain placeholders; choose credentials and review the contract IDs before running them.

## Development and validation

Run `npm ci --ignore-scripts`, `npm run typecheck`, `npm run build`, `npm run lint` and `npm test` in this directory. TypeScript is the source; `dist/` is generated by the official n8n CLI. The Azure DevOps pipeline in this directory builds a review artifact and does not publish to npm or submit to n8n.

Before publishing, test both webhook URL modes in a real n8n instance: endpoint challenge, `rawBody` availability, HMAC validation, event delivery, deletion, and reactivation. Test API key and OAuth2, including refresh and renewed consent for the batch scopes. Test at least one agreement through signature completion and final PDF download.

The Azure DevOps pipeline builds a review artifact only; it does not publish to npm. This package is maintained at [VIKA-Labs/n8n-nodes-vika-sign](https://github.com/VIKA-Labs/n8n-nodes-vika-sign). The GitHub Actions release workflow at `.github/workflows/publish.yml` validates the package, publishes with npm provenance, and runs the official community package scan. Releases authenticate through npm Trusted Publishing (GitHub OIDC) with stage-only permission; every staged version is approved by a maintainer with two-factor authentication. A passing build or scan is not n8n verification or n8n Cloud approval. See [release status](RELEASE-STATUS.md), the [submission guide](https://docs.n8n.io/connect/create-nodes/deploy-your-node/submit-community-nodes.md), and [verification guidelines](https://docs.n8n.io/connect/create-nodes/build-your-node/reference/verification-guidelines.md).
