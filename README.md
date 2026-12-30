# JosephPay

Production-oriented JosephPay fintech backend built with NestJS 12, TypeScript, PostgreSQL, Prisma 7, `@nestjs/authentication` (Bearer JWT), `@nestjs/mail`, Zod v4, and Swagger/OpenAPI.

> **Status:** Active development. The repository currently contains authentication, user, profile, RBAC (roles and permissions), wallet, wallet funding, email verification, KYC, wallet-balance, ledger, ledger-account resolution, transaction, internal transfer, and standalone webhook functionality. Financial provider integrations remain limited and should not yet be treated as production-ready.

## Technology stack

- Node.js and TypeScript
- NestJS 12 and Express
- PostgreSQL and Prisma ORM 7 (`prisma.config.ts`)
- `@nestjs/authentication` with Bearer JWT access tokens and rotating refresh tokens
- `@nestjs/mail` with Resend transport (falls back to `LogMailTransport` when `RESEND_API_KEY` is unset)
- Zod v4 validation (NestJS 12 Standard Schema `@Body({ schema })` on `Auth` and `User` endpoints; `ZodValidationPipe` across other modules)
- Swagger/OpenAPI documentation (`@nestjs/swagger` v12 with `bearerAuth` and automatic Standard Schema conversion)
- Jest and Supertest testing
- RabbitMQ integration groundwork

## Current functionality

Implemented API areas include:

- User registration, login, token refresh, and authenticated profile retrieval
- Bearer JWT authentication via global `AuthenticationGuard` (`@nestjs/authentication`), `@Public()`, and `@CurrentUser()`
- Automatic default role assignment on user registration (`CUSTOMER`) with support for optional non-privileged self-registration roles (`MERCHANT`)
- Role-based Access Control (RBAC) with Roles and Permissions CRUD backed by `roles`, `permissions`, `user_roles`, and `role_permissions`
- Granular permission attaching, detaching, and role-permission syncing with UUID deduplication and atomic transactions
- Database-enforced uniqueness for role and permission codes via Prisma `P2002` handling
- User role assignment and revocation with expiration tracking and audit metadata
- System role protections preventing deletion of core platform roles
- Idempotent permission seeding script (`npm run prisma:seed-permissions`, 58 permissions)
- User and login responses include assigned roles and their attached permission codes (`roles[].permissions`)
- Email verification (`POST /api/v1/users/verify`) and authenticated verification-email resend (`POST /api/v1/users/verification`) via `@nestjs/mail`
- User profile retrieval
- NGN and USD wallet creation
- Per-currency wallet balances backed by ledger accounts
- One immutable, globally unique 10-digit customer account number per wallet currency
- Customer wallet account-number resolution (`POST /api/v1/ledger-accounts/resolve`)
- Double-entry ledger posting for wallet transfers
- Atomic, idempotent user-to-user transfers with row-level balance locking
- Wallet funding initialization through a payment provider
- Provider-agnostic webhook intake with signature verification and duplicate delivery handling
- Transaction history listing and individual transaction retrieval
- KYC submission (currently public), retrieval, and review
- Prisma migrations and generated Prisma client

The application also exposes a basic health endpoint at `GET /`.

> **Current caveats:**
> - Refresh tokens use `@nestjs/authentication`'s default in-memory store; a persistent `RefreshTokenStore` must be registered before running in production (`allowInMemoryStorage` defaults to `false`).
> - Permissions are stored in `role_permissions` and loaded onto `@CurrentUser()` / `req.user`, but route-level RBAC permission enforcement guard is not yet implemented.
> - `POST /api/v1/kyc/:userId` is temporarily marked `@Public()` during development and should be protected before production use.

## Architecture

The project follows a modular-monolith structure. Each business area is organized under `src/module`, with shared infrastructure under `src/shared`, configuration under `src/config`, Prisma under `src/lib/prisma`, API documentation under `src/docs`, and module type augmentations under `src/types`.

```text
prisma.config.ts         Prisma 7 CLI config (schema: src/lib/prisma)
src/
├── config/              Environment schemas and validation
├── docs/                Swagger setup (bearerAuth) and response DTOs
├── lib/prisma/          Multi-file Prisma schema, migrations, seed scripts, and database service
├── module/
│   ├── Auth/
│   ├── Authorization/   Roles and Permissions CRUD
│   ├── jwtAuth/         JwtBearerProvider integration for @nestjs/authentication
│   ├── Kyc/
│   ├── Ledger/
│   ├── ledgerAccount/   Customer account-number resolution
│   ├── Profile/
│   ├── Transaction/
│   ├── Transfer/
│   ├── User/
│   ├── Wallet/
│   ├── WalletFunding/
│   └── Webhook/
├── shared/              Pipes, mail templates, exception filter, response helpers, and types
├── types/               @nestjs/authentication AuthenticationTypes augmentation
├── app.module.ts
└── main.ts
```

Business logic belongs in services, database access belongs in repositories, and controllers are responsible for transport concerns such as validation and response formatting.

The financial modules are split into `Wallet`, `WalletFunding`, `Ledger`, `ledgerAccount`, `Transaction`, and `Transfer`. Wallet funding is an application workflow, but its financial source of truth is one `Transaction` record with type `DEPOSIT`; there is no separate wallet-funding table. `Webhook` receives provider callbacks and delegates verified events to the funding workflow. Wallet creation provisions NGN and USD balances, corresponding customer ledger accounts, and one immutable customer-facing account number for each currency.

## Prerequisites

- Node.js compatible with the installed NestJS 12 and TypeScript versions
- npm
- PostgreSQL
- A Resend account and API key for email verification
- Dojah credentials and base URL for KYC verification

RabbitMQ support is present as groundwork, but the current listener is disabled and is not required for basic HTTP application startup.

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a local `.env` file. Never commit it:

   ```env
   POSTGRES_USER=postgres
   POSTGRES_PASSWORD=replace-with-a-local-password
   POSTGRES_DB=fintech_platform
   DATABASE_URL=postgresql://postgres:replace-with-a-local-password@db:5432/fintech_platform
   JWT_SECRET=replace-with-at-least-32-characters
   JWT_ACCESS_TTL=15m
   JWT_REFRESH_TTL=7d
   ISSUER=josephpay-api
   AUDIENCE=josephpay-clients
   COOKIE_SECRET=replace-with-a-base64-encoded-secret
   RESEND_API_KEY=re_your_api_key
   RESEND_FROM_EMAIL=no-reply@example.com
   DOJAH_SECRET_KEY=your_dojah_secret_key
   DOJAH_APP_ID=your_dojah_app_id
   DOJAH_BASE_URL=https://api.dojah.io
   PAYSTACK_SECRET_KEY=your_paystack_secret_key
   APP_URL=http://localhost:5000
   PORT=5000
   ```

   When running the API outside Docker, use `localhost` instead of `db` in `DATABASE_URL`. `PAYSTACK_SECRET_KEY` is optional in local env validation (`env.schema.ts`), and `PORT` defaults to `5000`.

3. Generate the Prisma client and apply development migrations (Prisma 7 reads `prisma.config.ts` automatically):

   ```bash
   npx prisma generate
   npx prisma migrate dev
   ```

   Use `prisma migrate dev` locally when changing the Prisma schema. It can create new migration files and is intended for interactive development.

   With Docker Compose, the `db_migrate` service applies the migrations that are already committed to the repository before `server-dev` starts. Run:

   ```bash
   docker compose up --build
   ```

   The Compose migration service uses `prisma migrate deploy` because startup should apply known migrations deterministically.

4. Seed the system ledger accounts and platform permissions:

   ```bash
   npm run prisma:seed-system-accounts
   npm run prisma:seed-permissions
   ```

   - `prisma:seed-system-accounts` (`src/lib/prisma/seed-system-accounts.ts`) idempotently creates the `PAYSTACK_CLEARING_NGN` and `PAYSTACK_CLEARING_USD` system ledger accounts required before a Paystack funding webhook can post its double-entry transaction.
   - `prisma:seed-permissions` (`src/lib/prisma/seed-permission-script.ts`) idempotently upserts all 58 platform permissions inside a database transaction, preserving existing UUIDs and `role_permissions` links.

5. Start the development server:

   ```bash
   npm run start:dev
   ```

The API is available at `http://localhost:5000` by default. The port can be changed with `PORT`.

## Production Docker deployment

Production uses the `production` Dockerfile stage for the API and a separate `migration` stage for the one-time Prisma migration job. PostgreSQL is expected to be an externally managed database with backups, restricted network access, monitoring, and recovery procedures.

Copy `.env.production.example` to `.env.production`, replace every placeholder, and provide the file through your deployment secret store. Never commit `.env.production` or real production credentials.

Start the production stack with:

```bash
docker compose -f compose.production.yaml up -d --build
```

The API starts only after the migration job completes successfully. The API image does not run migrations, so multiple API replicas cannot race to update the schema. TLS, DNS, and reverse proxying should be provided by the hosting platform or load balancer in front of the API.

To stop the stack:

```bash
docker compose -f compose.production.yaml down
```

## Production database migrations

Production deployments should run migrations once as a deployment step before starting or updating API instances:

```bash
npx prisma migrate deploy
```

Do not run `prisma migrate dev` in production, and do not run migrations independently in every API replica. `migrate deploy` only applies committed migrations and is safe for a non-interactive deployment job.

The PostgreSQL service in `compose.yaml` remains intended for local development and controlled self-hosting.

## API documentation

API routes use the `/api/v1` version prefix. Swagger UI is available at:

```text
http://localhost:5000/docs
```

Current routes:

| Area               | Method | Route                                 | Authentication     |
| ------------------ | ------ | ------------------------------------- | ------------------ |
| Health             | GET    | `/`                                   | Public             |
| Auth               | POST   | `/api/v1/auth/login`                  | Public             |
| Users              | POST   | `/api/v1/users`                       | Public             |
| Users              | POST   | `/api/v1/users/refresh`               | Public             |
| Users              | POST   | `/api/v1/users/verify`                | Public             |
| Users              | POST   | `/api/v1/users/verification`          | Required           |
| Users              | GET    | `/api/v1/users`                       | Required           |
| Profiles           | GET    | `/api/v1/users/profile`               | Required           |
| Wallets            | POST   | `/api/v1/wallet`                      | Required           |
| Wallet funding     | POST   | `/api/v1/wallet/fund`                 | Required           |
| Ledger accounts    | POST   | `/api/v1/ledger-accounts/resolve`     | Required           |
| Internal transfers | POST   | `/api/v1/transfers/internal`          | Required           |
| Transactions       | GET    | `/api/v1/transactions`                | Required           |
| Transactions       | GET    | `/api/v1/transactions/:transactionId` | Required           |
| Webhooks           | POST   | `/api/v1/webhooks`                    | Provider signature |
| KYC                | POST   | `/api/v1/kyc/:userId`                 | Public (temporary) |
| KYC                | GET    | `/api/v1/kyc/:userId`                 | Required           |
| KYC                | PATCH  | `/api/v1/kyc/:userId/review`          | Required           |
| Roles              | POST   | `/api/v1/roles`                       | Required           |
| Roles              | GET    | `/api/v1/roles`                       | Required           |
| Roles              | GET    | `/api/v1/roles/:id`                   | Required           |
| Roles              | PATCH  | `/api/v1/roles/:id`                   | Required           |
| Roles              | DELETE | `/api/v1/roles/:id`                   | Required           |
| Roles              | POST   | `/api/v1/roles/:id/permissions`       | Required           |
| Roles              | DELETE | `/api/v1/roles/:id/permissions`       | Required           |
| Roles              | POST   | `/api/v1/roles/assign-user`           | Required           |
| Roles              | POST   | `/api/v1/roles/revoke-user`           | Required           |
| Roles              | GET    | `/api/v1/roles/users/:userId`         | Required           |
| Permissions        | POST   | `/api/v1/permissions`                 | Required           |
| Permissions        | GET    | `/api/v1/permissions`                 | Required           |
| Permissions        | GET    | `/api/v1/permissions/:id`             | Required           |
| Permissions        | PATCH  | `/api/v1/permissions/:id`             | Required           |
| Permissions        | DELETE | `/api/v1/permissions/:id`             | Required           |

Standard wrapped responses follow this shape:

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {}
}
```

Standard error payloads follow this shape:

```json
{
  "success": false,
  "message": "A safe, user-facing error message",
  "code": "ERROR_CODE",
  "errors": []
}
```

### Authentication (Bearer JWT)

All routes are protected by the global `AuthenticationGuard` from `@nestjs/authentication` unless decorated with `@Public()` from `@nestjs/authentication`.

1. Call `POST /api/v1/auth/login` with `email` and `password`. The response returns the user profile (including `roles[].permissions`) along with `data.accessToken` and `data.refreshToken`.
2. Send the access token on protected requests using the `Authorization` header:

   ```http
   Authorization: Bearer <data.accessToken>
   ```

3. In Swagger UI (`/docs`), click **Authorize**, paste `<data.accessToken>` into **bearerAuth**, and execute protected endpoints directly.
4. Refresh an expired access token via `POST /api/v1/users/refresh` with `{ "refreshToken": "<data.refreshToken>" }`. This endpoint returns `{ "accessToken", "refreshToken", "expiresIn" }`.
5. Email verification endpoints:
   - `POST /api/v1/users/verify` (public) accepts `{ "token": "<token>" }` and returns `{ "email", "emailVerified": true }`.
   - `POST /api/v1/users/verification` (protected) resends the verification email to the signed-in user and returns `202 Accepted`.

`AuthController` and `UserController` validate request bodies with NestJS 12 Standard Schema (`@Body({ schema })`) backed by Zod v4. `@nestjs/swagger` v12 derives their OpenAPI request schemas directly from those Zod definitions.

### Role-Based Access Control (RBAC)

The platform manages roles and permissions in `roles`, `permissions`, `user_roles`, and `role_permissions`:

- **Permissions**: Defined as `resource:action` (e.g. `users:create`, `transfers:read`, `balances:read`).
- **Roles**: Groups of permissions (e.g. `CUSTOMER`, `MERCHANT`, `SUPPORT`, `FINANCE_OFFICER`, `ADMIN`, `SUPER_ADMIN`).
- **Uniqueness**: Duplicate role and permission codes are enforced by PostgreSQL `@unique` constraints and mapped from Prisma `P2002` errors to `409 Conflict` (`ROLE_CODE_EXISTS` / `PERMISSION_CODE_EXISTS`).
- **Permission Deduplication**: `createRole`, `updateRole`, and `attachPermissions` deduplicate `permissionIds` and run inside database transactions.
- **System Role Safeguards**: Roles flagged with `isSystem: true` cannot be deleted via the API.
- **Assignment Integrity**: A custom role cannot be deleted if active users are currently assigned to it.
- **User Registration**: New users are automatically assigned the default `CUSTOMER` role inside an atomic database transaction. Public self-registration allows optional non-privileged roles (such as `MERCHANT`), while privileged roles are rejected with `403 Forbidden`.
- **Loaded on Auth Context**: `UserRepository.findById` and `AuthRepository.findByEmail` load `userRole.role.permissions.permission`, and `mapUserProfile` exposes permission codes under `roles[].permissions`.

Example user role assignment request (`POST /api/v1/roles/assign-user`):

```json
{
  "userId": "4b0ebf08-1c4c-4a7d-8b0a-9f4d42c1f4bc",
  "roleId": "c2d1f7f5-7f87-45ed-86d1-4f3f6a5c4e01",
  "expiresAt": "2027-12-31T23:59:59.000Z"
}
```

### Wallet accounts and account resolution

`POST /api/v1/wallet` provisions one balance and one customer-facing account number for every supported currency. Account numbers are generated by the server, are globally unique 10-digit strings, and cannot be supplied or changed by clients.

Example wallet balance response item:

```json
{
  "id": "b3f22c43-6f8d-4b7f-b3a9-6de7b3a2b6c1",
  "accountNumber": "1000000001",
  "currency": "NGN",
  "balance": "0",
  "createdAt": "2026-08-06T11:00:00.000Z",
  "updatedAt": "2026-08-06T11:00:00.000Z"
}
```

Use `POST /api/v1/ledger-accounts/resolve` with `{ "accountNumber": "1000000001" }` to validate an active customer wallet account number and return recipient name and currency without exposing internal identifiers or balances.

The customer-facing `accountNumber` is separate from the internal ledger `code`. Ledger codes remain stable identifiers used for accounting and system account lookups; they must not be treated as customer account numbers.

### Transfers and transactions

Transfers move funds from the authenticated user's wallet to a customer wallet identified by `recipientAccountNumber` in the requested currency. The account number must be a 10-digit active customer wallet account. The request amount must be a positive integer string representing the smallest currency unit, for example `10050` for ₦100.50. Each transfer requires an idempotency key; repeating the same request for the same authenticated user returns the existing transaction instead of processing it again. An optional description of up to 500 characters is stored on the transaction.

Example request:

```json
{
  "recipientAccountNumber": "1000000001",
  "currency": "NGN",
  "amount": "10050",
  "description": "Payment for services",
  "idempotencyKey": "send-2026-09-27-001"
}
```

Transfer processing runs inside one database transaction. It locks both wallet balances in a deterministic order, creates a transaction record, posts matching debit and credit ledger entries, updates the cached balances, and marks the transaction successful. A transfer fails when the destination or currency balance is missing, the sender has insufficient funds, the amount is invalid, or the source and destination users are the same.

Transaction amounts and ledger-entry amounts are serialized as strings in API responses because they are stored as PostgreSQL `BIGINT` values.

### Wallet funding and webhooks

Wallet funding is initiated with `POST /api/v1/wallet/fund`. The request requires an idempotency key and creates one `DEPOSIT` transaction. The response contains the transaction reference and provider checkout details when available.

Example request:

```json
{
  "amount": "2500000",
  "currency": "NGN",
  "customerEmail": "customer@example.com",
  "provider": "PAYSTACK",
  "idempotencyKey": "funding-request-123"
}
```

The transaction starts in `PROCESSING` and is only marked `SUCCESS` after the provider webhook is signature-verified and the payment amount and currency are verified. Ledger entries and the wallet balance are updated atomically. Repeated funding requests with the same idempotency key return the original transaction.

Paystack wallet funding uses amounts in the smallest currency unit. The Paystack `charge.success` webhook must contain the same provider reference, amount, and currency as the initialized transaction. The funding workflow posts a debit to the matching Paystack system ledger account and a credit to the customer wallet ledger account. The transaction row is locked while the ledger posting is performed so concurrent webhook deliveries cannot post the same funding twice.

All payment providers send callbacks to the single public endpoint `POST /api/v1/webhooks`. The webhook module identifies the provider from provider-specific signature headers, verifies the raw request body, persists the webhook event for deduplication, and delegates payment settlement to the wallet-funding workflow. Webhook controllers do not accept provider identity from the request body.

For Paystack, configure the webhook URL as:

```text
POST /api/v1/webhooks
Header: x-paystack-signature: <Paystack HMAC-SHA512 signature>
```

The endpoint is public but rejects requests with an invalid signature. Repeated events are acknowledged as duplicates and do not create additional ledger entries.

## Database and money-handling rules

- PostgreSQL is the source of truth.
- IDs are UUIDs and database tables/columns follow snake_case naming (note: `role_permissions` was normalized in `20261229104500_rename_role_permissions` with `timestamptz` timestamps and `updated_at`).
- Wallets contain one `WalletBalance` per supported currency, and each balance is linked to a customer `LedgerAccount` with one immutable customer-facing account number.
- `LedgerAccount.code` is an internal accounting identifier; `LedgerAccount.accountNumber` is the globally unique customer-facing identifier for customer wallet accounts. System ledger accounts may not have an account number.
- `Transaction` records describe financial operations and payment-provider state, while `LedgerEntry` records provide the debit and credit postings for each operation.
- Wallet funding does not have a second financial table; one funding request maps to one `Transaction`.
- Monetary values are stored as integers in the smallest currency unit; floating-point arithmetic must not be used for money.
- Wallet balances are cached values and must only change as part of a financial transaction.
- Financial movements use atomic database transactions and double-entry ledger entries.
- Ledger entries and audit records must be immutable.
- Financial endpoints must support idempotency and return the original result for duplicate requests.
- Financial data must not be cascade-deleted.
- Wallet balances cannot become negative.
- Users cannot withdraw until KYC is verified.

Key migrations include:
- `20260927110000_wallet_ledger_refactor` (wallet/balance/ledger refactor)
- `20261109120000_add_ledger_account_number` (10-digit account-number sequence)
- `20261128134410_role_permission` (RBAC tables)
- `20261229104500_rename_role_permissions` (renamed `RolePermission` to `role_permissions` with `snake_case` columns, `timestamptz`, and `updated_at`)

During development, generate the client, apply migrations, and run seed scripts with:

```bash
npx prisma generate
npx prisma migrate dev
npm run prisma:seed-system-accounts
npm run prisma:seed-permissions
```

For the project's detailed standards, see [API_GUIDELINES.md](API_GUIDELINES.md), [BUSINESS_RULES.md](BUSINESS_RULES.md), [DATABASE_GUIDELINES.md](DATABASE_GUIDELINES.md), and [AGENTS.md](AGENTS.md).

## Development commands

```bash
npm run start:dev                   # Start in watch mode
npm run build                       # Compile the application
npm run start:prod                  # Start the compiled application
npm run prisma:seed-system-accounts # Build and seed Paystack system accounts
npm run prisma:seed-permissions     # Build and seed all 58 platform permissions
npm run test                        # Run unit tests
npm run test:e2e                    # Run end-to-end tests
npm run test:cov                    # Generate coverage
npm run lint                        # Run ESLint with safe fixes
npm run format                      # Format source and test TypeScript files
```

Run tests after changes to services, validation, authentication, database access, or request handling. Financial workflows should include transaction, idempotency, rollback, and balance-integrity tests as they are introduced.

## Security and configuration

- Keep `.env` and all credentials outside version control.
- Use strong, unique `JWT_SECRET` (at least 32 characters) and base64 `COOKIE_SECRET` values.
- Do not expose database errors, secrets, password hashes, OTPs, or provider credentials in API responses or logs.
- Validate request bodies, parameters, queries, and headers at the application boundary.
- External providers must be verified, persisted, retried safely, and logged with correlation context.

## Roadmap

Planned areas include:

- Route-level RBAC permission guard enforcement (using loaded `role_permissions`)
- Persistent `RefreshTokenStore` for `@nestjs/authentication` in production
- Protecting `POST /api/v1/kyc/:userId` once onboarding flows are finalized
- Withdrawals, refunds, and settlements with full ledger and idempotency guarantees
- Queue-based webhook processing and additional payment-provider adapters
- Notifications and provider integrations
- Immutable audit logging
- RabbitMQ, Redis, BullMQ, CI/CD, rate limiting, Helmet, and operational observability

## Documentation maintenance

Update this README whenever a module, route, environment variable, migration workflow, payment provider, or operational dependency changes. Each new financial feature should document its endpoint, authentication, idempotency behavior, transaction type, ledger effect, webhook behavior, and response shape. Keep Swagger DTOs and this README synchronized.
