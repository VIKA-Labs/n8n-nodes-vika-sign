# n8n connector release status

Updated: 2026-12-01

The package source is version 1.3.0. Its post-signature, lifecycle, batch, webhook, and agreement flows have been exercised in the production VIKA tenant through the remote n8n homologation instance; evidence is recorded in the dated reports under `../../docs/`. The latest requested release adjustments document how per-user API identity and tenant isolation work, and add editor/credential translations for Portuguese, Spanish, French, German, Italian, Japanese, and Chinese.

## Implemented

- API key and OAuth credentials explicitly describe the VIKA principal used for API/audit identity. The README explains that n8n does not automatically forward the workflow runner's identity and that personal credentials and n8n sharing restrictions are needed for per-user attribution.
- Dynamic node and credential translation files exist for `pt`, `es`, `fr`, `de`, `it`, `ja`, and `zh`, using English as fallback. Translation coverage is partial; dynamically loaded option values, subtitles, API errors, and workflow data are not translated by these files.
- The package uses the official `@n8n/node-cli` build/lint toolchain and has no production runtime dependencies declared.
- The package's 1.3.0 capability set and production homologation evidence are documented in `README.md`, `COMPATIBILITY.md`, and `../../docs/N8N_*.md`.

## External publication gates

1. The only configured Git remote is Azure DevOps. n8n verification requires the package repository link to resolve to a public GitHub repository; the exact `owner/repository` has not been provided or configured.
2. A root `.github/workflows/publish.yml` is prepared in this branch, with validation, tag/version matching, provenance publishing, and the official package scan. It has not been copied to a public GitHub repository or run there.
3. `npm whoami` returns `ENEEDAUTH`. npm Trusted Publishing must be configured by a maintainer with access to the package and the confirmed GitHub repository/workflow.
4. The n8n verification guidelines currently require English-only node UI and documentation. This release includes non-English translations; the GitHub publish workflow now blocks until that conflict is resolved.
5. Run the official `@n8n/scan-community-package` against the final package artifact and resolve its findings.
6. Publish through the configured workflow, submit in the n8n Creator Portal, and wait for review. Do not claim verified status or n8n Cloud availability before acceptance.

See [`../../docs/N8N_PUBLICATION_READINESS.md`](../../docs/N8N_PUBLICATION_READINESS.md) for the precise information and access needed. The Azure DevOps pipeline creates an internal review artifact only; it is not an npm release pipeline.
