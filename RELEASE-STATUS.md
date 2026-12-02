# n8n connector release status

Updated: 2026-12-02

The package source is version 1.3.0. Its post-signature, lifecycle, batch, webhook, and agreement flows have been exercised in the production VIKA tenant through the remote n8n homologation instance. The package UI and documentation are maintained in English to comply with n8n verification requirements. Credential identity and tenant boundaries are documented explicitly.

## Implemented

- API key and OAuth credentials explicitly describe the VIKA principal used for API/audit identity. The README explains that n8n does not automatically forward the workflow runner's identity and that personal credentials and n8n sharing restrictions are needed for per-user attribution.
- The node, credential, help, error, and package documentation source is English-only. The release guard and regression test reject non-English node translation directories.
- The package uses the official `@n8n/node-cli` build/lint toolchain and has no production runtime dependencies declared.
- The package's 1.3.0 capability set is documented in `README.md` and `COMPATIBILITY.md`.

## External publication gates

1. Configure npm Trusted Publishing for `VIKA-Labs/n8n-nodes-vika-sign` and `.github/workflows/publish.yml`, or add a short-lived bootstrap `NPM_TOKEN` secret for the first GitHub Actions release.
2. Publish version 1.3.0 from tag `n8n-v1.3.0`; resolve any build, provenance, or official package scan findings.
3. Submit the npm package through the n8n Creator Portal and wait for review. Do not claim verified status or n8n Cloud availability before acceptance.

The Azure DevOps pipeline creates an internal review artifact only; it is not an npm release pipeline.
