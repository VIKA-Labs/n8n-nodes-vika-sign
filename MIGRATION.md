# Migrating signature workflows to VIKA Sign

Start with a disposable agreement in the VIKA tenant that owns the destination credential. The credential selects the tenant. Keep the existing provider's evidence and signed documents in its archive until retention requirements are met.

| Existing workflow concept | VIKA Sign node operation | Review before enabling |
|---|---|---|
| Create envelope/document | Agreement → Create Draft | PDF binary or Base64, name, signing order, external reference |
| Add signer | Agreement → Add Participant | Email, role, phone, CPF and order |
| Signer authentication | Agreement → Set Participant Authentication | Methods supported and enabled in your tenant |
| Signature placement | Agreement → Set Fields → Visual Fields | Document ID, participant ID, page and coordinates |
| Activate/send envelope | Agreement → Send | Recipients, channels and idempotency key |
| All-in-one document sending | Agreement → Create and Send | Set approval only after reviewing the exact input; use unchanged input on retry |
| Template variables/roles | Template → Preview / Apply | Select a template, load its variable and role keys; preview before creating |
| Completion callback | VIKA Sign Trigger → envelope.completed | The original provider's event names and signature format must be mapped explicitly |
| Download signed document | Evidence → Get Final PDF | SHA-256 comparison occurs before binary output |
| Audit trail | Evidence → Get Evidence Package | Preserve agreement ID, ledger integrity, package hash and archive reference |
| Bulk sending | Batch → Create / List Items / Retry Failed Items | Unique itemKey per row; sending defaults to disabled |
| CRM record correlation | Agreement → List → External Reference | Use a stable record ID from your CRM; inspect existing agreements before creating |

Clicksign, ZapSign and D4Sign use different statuses, authentication names and callback formats. Map each state to the canonical VIKA event catalog returned by the trigger's event menu. Do not treat `completed`, `signed`, `finalized` or `closed` as interchangeable without checking the source provider's payload. This kit maps workflow concepts; it does not import third-party signing evidence or make third-party signatures VIKA signatures.

The bundled workflows are inactive examples. They use `CUSTOM.*` node IDs for the project's remote private installation. When installing the published community package, replace these node type prefixes with `n8n-nodes-vika-sign.*` in a copy before import. See `scripts/prepare-workflows.cjs`.
