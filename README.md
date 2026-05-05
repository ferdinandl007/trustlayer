# trustlayer

The trust layer for AI agents.

Pre-product. The repo today is the engineering substrate so the v0 prototype
can land safely the moment we pick a wedge.

## Quick start

```bash
corepack enable && corepack prepare pnpm@9.15.0 --activate
pnpm install
pnpm --filter web dev
```

See [`ENGINEERING.md`](./ENGINEERING.md) for stack, conventions, CI, deploys,
and secrets.

## Layout

```
apps/web/        Next.js app (placeholder)
packages/        Shared libraries (empty)
.github/         CI + deploy workflows
```

## Status

| Thing | Where |
|---|---|
| CI | [GitHub Actions](../../actions/workflows/ci.yml) |
| Staging | [GitHub Pages](../../actions/workflows/deploy-staging.yml) |
| Engineering docs | [`ENGINEERING.md`](./ENGINEERING.md) |
