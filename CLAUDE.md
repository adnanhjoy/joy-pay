# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run start:dev      # Start dev server with watch
npm run build          # Build for production
npm run start:prod     # Run production build (node dist/main)
npm run lint           # ESLint with auto-fix
npm run format         # Prettier
npm test               # Jest unit tests
npm run test:e2e       # E2E tests (jest --experimental-vm-modules)
npx prisma generate    # Regenerate Prisma client
npx prisma migrate dev # Run migrations
```

Node v24.11.1, npm 11.6.2 (per `.nvmrc` and `engines` in package.json).

## Architecture

**NestJS payment gateway** (Joy Pay) — a backend infrastructure layer for payment providers in Bangladesh (bKash, Nagad, Card). It does NOT directly integrate with external payment APIs; instead it provides a unified internal API that merchant-facing apps consume.

### Module layout (`src/modules/`)

| Module | Role |
|---|---|
| `auth` | Dual auth: JWT for admin users, HMAC-SHA256 (`x-api-key` + `x-signature` + `x-timestamp`) for merchant API consumers |
| `merchant` | Merchant CRUD + onboarding |
| `payment` | Initiate/process payments, orchestrates provider calls |
| `transaction` | Transaction lifecycle tracking (INITIATED → PENDING → SUCCESS/FAILED) |
| `provider` | **Strategy/Factory pattern** — `ProviderFactory` resolves a `PaymentProvider` interface. Real providers (`bkash.provider.ts`, `nagad.provider.ts`) and mock providers (`mock-bkash`, `mock-nagad`, `mock-card`) for sandbox. Toggled by `PAYMENT_SANDBOX` env var. Provider callbacks are received via `provider-callback.controller.ts`. |
| `webhook` | Outbound webhook dispatcher after payment state changes |
| `fraud` | Rule-based fraud engine — rules stored in DB, evaluated in priority order, each returning a score + action (`ALLOW`/`FLAG`/`BLOCK`). Built-in rules: velocity, amount-threshold, bin-blocklist, ip-country-match, time-restriction. |

### Cross-cutting (`src/common/`)

- `hmac.util.ts` — signature generation/verification for merchant API auth
- `api-key-auth.guard.ts` + `api-key.decorator.ts` — guard that validates HMAC headers on merchant routes
- `app-config.service.ts` — wraps `@nestjs/config` for typed env access

### Key patterns

- **Global prefix**: all routes under `/api/v1` (set in `main.ts`)
- **Raw body for HMAC**: Express middleware captures raw body before NestJS parsing (`main.ts`)
- **Validation**: `ValidationPipe` with `whitelist: true, transform: true` globally
- **CORS**: `origin: true, credentials: true`
- **Database**: Prisma service (`src/database/prisma.service.ts`) injected as a scoped service; schema at `prisma/schema.prisma`
- **Swagger**: mounted at `/docs`, includes API key, signature, and bearer auth definitions
- **E2E tests**: use `node --experimental-vm-modules` (ESM compat)
