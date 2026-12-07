# KianFrontShared

Canonical shared UI and API client, imported from KianFront commit 90cf1b6f6d0bef4bc9b2ca1f9f30aac21bc275d8. Initial version 0.1.0; original history retained in private KianFront.

Independent applications currently vendor a versioned snapshot of packages/ui and packages/api-client, allowing builds without cross-repository secrets. Do not edit vendored copies as canonical source. Update shared repository first, then synchronize reviewed snapshots with provenance. Future GitHub Packages publishing requires package scope/configuration and consumer repository access grants; no registry credentials are configured or assumed.

Node 22 / pnpm 10.12.1: corepack enable, pnpm install, pnpm typecheck, pnpm build. Packages ship TypeScript source consumed by Next transpilePackages. No auth/player/i18n packages yet; introduce as required. No runtime secrets.
