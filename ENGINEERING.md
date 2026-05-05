# Engineering

How we build software at Trustlayer. Keep this short. Update it when something
changes; do not let it rot.

## Stack

- **Language:** TypeScript everywhere. Strict mode on. No JS source files.
- **Runtime:** Node.js 20 LTS.
- **Framework (web):** Next.js 14 (App Router). Static export today; we will
  switch to a hybrid Vercel deploy when we need server routes.
- **Lint / format:** [Biome](https://biomejs.dev) — single tool, one config.
- **Tests:** [Vitest](https://vitest.dev) for unit tests. Browser/E2E added
  when there is something worth E2E testing.
- **Package manager:** pnpm 9, monorepo via pnpm workspaces.

### Why this stack

- We do not yet know what the v0 wedge looks like. Next.js + TypeScript can
  pivot from marketing site → SaaS app → hybrid SSR/API without rewrites.
- Boring, widely used, easy to hire for. No exotic toolchains.
- Single language across web, API, future SDK = one mental model.

### Why a monorepo

- One PR can land coordinated changes to web + API + shared SDK.
- Shared TypeScript types between client and server, no schema drift.
- We own one CI config, not three.
- We can split things out later if we ever need to. Splitting is easy;
  reuniting is painful.

## Repository layout

```
.
├── apps/
│   └── web/                # Next.js app (placeholder today)
├── packages/               # Shared libraries (sdk, types, ui, …) — empty for now
├── .github/workflows/      # CI + deploy
├── biome.json              # lint + format
├── tsconfig.base.json      # shared TS compiler settings
├── pnpm-workspace.yaml
└── ENGINEERING.md          # this file
```

## Run locally

Requirements: Node.js ≥ 20.11, pnpm ≥ 9 (`corepack enable && corepack prepare pnpm@9.15.0 --activate`).

```bash
pnpm install
pnpm --filter web dev          # http://localhost:3000
pnpm lint                      # biome
pnpm typecheck                 # tsc --noEmit across packages
pnpm test                      # vitest
pnpm build                     # next build (static export)
```

## Conventions

- **Branches:** trunk-based. Work happens on short-lived branches off `main`,
  reviewed via PR, squash-merged. No long-running release branches.
- **Commits:** imperative subject under 70 chars (e.g. `add foo`, not `added foo`).
  Reference the Paperclip ticket id when there is one (e.g. `DOC-3`).
- **PRs:** must be green (CI lint + typecheck + test + build) before merge. No
  `--no-verify`, no skipping CI. If a hook is wrong, fix the hook.
- **Code style:** Biome decides. Do not argue with the formatter.
- **Imports:** absolute imports via the `@/` alias inside `apps/web` (`tsconfig.json` `paths`).
- **Tests:** colocate `foo.test.ts` next to `foo.ts`. One assertion concept per test.
- **Types:** prefer narrow types over `any`. `noUncheckedIndexedAccess` is on
  globally — handle the `undefined` case.
- **No dead code.** Delete it. Git remembers.

## CI

GitHub Actions, defined in `.github/workflows/ci.yml`.

Runs on every push to `main` and every pull request:

1. `pnpm install --frozen-lockfile`
2. `pnpm lint`
3. `pnpm typecheck`
4. `pnpm test`
5. `pnpm build`

A red CI blocks merge. Branch protection on `main` requires the `Lint & Test`
check to pass.

## Staging deploy

`.github/workflows/deploy-staging.yml` deploys `apps/web` to **GitHub Pages**
on every push to `main`.

- Cost: $0/mo (GitHub Pages is free for public repos).
- URL: `https://<github-user>.github.io/trustlayer/` — see the latest run on
  the [Actions tab](../../actions/workflows/deploy-staging.yml).
- Build artifact: static export of the Next.js app (`apps/web/out/`).

### When we outgrow GitHub Pages

The minute we need a server route (auth callback, webhook receiver, audit log
ingest), we switch staging to **Vercel**:

1. Create a Vercel project pointed at this repo, root = `apps/web`.
2. Drop `output: "export"` from `next.config.mjs`.
3. Replace `deploy-staging.yml` with Vercel's git integration. CI keeps
   running on PRs; Vercel handles deploys.
4. Vercel free hobby tier remains $0/mo until we ship to real users.

We did not start on Vercel because doing so requires an account credential and
manual project linking. GitHub Pages was zero-credential, zero-setup, and good
enough for the placeholder.

## Secrets

**Rule one: secrets never enter the repo.** Not in `.env`, not in committed
fixtures, not in CI logs. `.env` is gitignored and `.env.example` is the only
env file we commit.

### Where secrets live

| Scope | Store | Notes |
|---|---|---|
| **CI / Actions** | GitHub Actions repo secrets (Settings → Secrets and variables → Actions). | Only the CTO can read/write today. Add per-environment secrets when we have a prod env. |
| **Local dev (shared)** | 1Password vault `trustlayer-dev` (TBD — set up when we need a shared dev secret). | Pull into `.env.local` via `op inject` or copy-paste. |
| **Per-engineer** | `.env.local`. | Never committed. |
| **Production** (later) | Vercel/Fly env vars + 1Password mirror for break-glass. | Separate vault from dev. |

### Adding a secret

1. Add an entry to `.env.example` documenting the variable name and what it's for.
2. Put the real value in 1Password (dev) and the GitHub Actions secret (CI).
3. Reference it in code via `process.env.FOO` and validate at boot.
4. Never log it.

### Rotation

- **Routine:** rotate every 90 days, or immediately on suspected exposure.
- **On compromise / off-boarding:** rotate same day. Revoke first, regenerate
  second, redeploy third.
- **Process:** generate the new value, update the canonical store (1Password
  + GitHub Actions secret + Vercel env when applicable), invalidate the old
  value at the provider, redeploy. Record the rotation date in the 1Password
  item notes.
- **What counts as a secret:** anything that grants access — API tokens,
  database URLs with creds, signing keys, OAuth client secrets, webhook
  signing secrets. URLs without auth are not secrets.

### What to do if you commit a secret

1. Rotate the secret immediately at the provider — assume it is leaked the
   moment it touches git.
2. Tell the CTO.
3. Remove it from history (`git filter-repo`) and force-push only after the
   rotation is confirmed.

## Security posture (early)

We are building a trust product. Security is table stakes, not an afterthought.

- Threat-model anything touching identity, audit logs, secrets, or customer
  data **before** writing it. Loop in a security reviewer (hire one when we
  have the headcount; the CTO covers the role until then).
- Use libraries, not hand-rolled crypto.
- Default to the least-privileged token / scope that works.
- Audit-log mutations on anything customer-visible from day one.

## Changing this document

Keep it short. If a section grows past a screen, that section probably wants
its own doc under `docs/`. Update via PR; do not silently drift.
