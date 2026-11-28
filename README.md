# JosephPay

Production-oriented JosephPay fintech backend built with NestJS, TypeScript, PostgreSQL, Prisma, JWT authentication, Zod validation, Swagger, and Resend email delivery.

> **Status:** Active development. The repository currently contains authentication, user, profile, wallet, wallet funding, email-verification, KYC, wallet-balance, ledger, transaction, transfer, and standalone webhook functionality. Financial provider integrations remain limited and should not yet be treated as production-ready.

## Technology stack

- Node.js and TypeScript
- NestJS and Express
- PostgreSQL and Prisma ORM
- JWT authentication with HTTP-only cookies
- Zod request validation
- Swagger/OpenAPI documentation
- Jest and Supertest testing
- Resend email delivery
- RabbitMQ integration groundwork

## Current functionality

Implemented API areas include:

- User registration and authenticated profile retrieval
- Automatic default role assignment on user registration (`CUSTOMER`) with support for optional self-registration roles (`MERCHANT`)
- Role-based Access Control (RBAC) with Roles and Permissions CRUD
- Granular permission attaching, detaching, and role-permission syncing
- User role assignment and revocation with expiration tracking and audit trails
- System role protections preventing deletion or modification of core platform roles
- Login with access and refresh tokens stored in HTTP-only cookies
- Email verification and verification-email resend
- User profile retrieval
- NGN and USD wallet creation
- Per-currency wallet balances backed by ledger accounts
- One immutable, globally unique 10-digit customer account number per wallet currency
- Double-entry ledger posting for wallet transfers
- Atomic, idempotent user-to-user transfers with row-level balance locking
- Wallet funding initialization through a payment provider
- Provider-agnostic webhook intake with signature verification and duplicate delivery handling
- Transaction history listing and individual transaction retrieval
- KYC submission, retrieval, and review
- Global authentication guard with public-route support
- Prisma migrations and generated Prisma client

The application also exposes a basic health endpoint at `GET /`.

## Architecture

The project follows a modular-monolith structure. Each business area is organized under `src/module`, with shared infrastructure under `src/shared`, configuration under `src/config`, Prisma under `src/lib/prisma`, and API documentation under `src/docs`.

```text
src/
├── config/              Environment schemas and validation
├── docs/                Swagger setup and response DTOs
├── lib/prisma/          Prisma schema, migrations, and database service
├── module/
│   ├── Auth/
│   ├── Authorization/
│   ├── Kyc/
│   ├── Profile/
│   ├── User/
│   ├── Wallet/
│   ├── WalletFunding/
│   ├── Webhook/
│   ├── Ledger/
│   ├── Transaction/
│   ├── Transfer/
│   └── email-verification/
├── shared/              Guards, validation, mail, responses, and types
├── app.module.ts
└── main.ts
```

Business logic belongs in services, database access belongs in repositories, and controllers are responsible for transport concerns such as validation and response formatting.

The financial modules are split into `Wallet`, `WalletFunding`, `Ledger`, `Transaction`, and `Transfer`. Wallet funding is an application workflow, but its financial source of truth is one `Transaction` record with type `DEPOSIT`; there is no separate wallet-funding table. `Webhook` receives provider callbacks and delegates verified events to the funding workflow. Wallet creation provisions NGN and USD balances, corresponding customer ledger accounts, and one immutable customer-facing account number for each currency.

## Prerequisites

- Node.js compatible with the installed NestJS and TypeScript versions
- npm
- PostgreSQL
- A Resend account and API key for email verification
- Dojah credentials and base URL for KYC verification

RabbitMQ support is present as groundwork, but the current listener is disabled and is not required for the basic HTTP application startup.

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
   JWT_ACCESS_SECRET=replace-with-at-least-32-characters
   JWT_REFRESH_SECRET=replace-with-at-least-32-characters
   JWT_ACCESS_TTL=15m
   JWT_REFRESH_TTL=7d
   RESEND_API_KEY=re_your_api_key
   RESEND_FROM_EMAIL=no-reply@example.com
   DOJAH_SECRET_KEY=your_dojah_secret_key
   DOJAH_APP_ID=your_dojah_app_id
   DOJAH_BASE_URL=https://api.dojah.io
   PAYSTACK_SECRET_KEY=your_paystack_secret_key
   PORT=5000
   ```

   When running the API outside Docker, use `localhost` instead of `db` in
   `DATABASE_URL`.

3. Generate the Prisma client and apply development migrations:

   ```bash
   npx prisma generate --schema src/lib/prisma
   npx prisma migrate dev --schema src/lib/prisma
   ```

   Use `prisma migrate dev` locally when changing the Prisma schema. It can
   create new migration files and is intended for interactive development.

   With Docker Compose, the `db_migrate` service applies the migrations that
   are already committed to the repository before `server-dev` starts. Run:

   ```bash
   docker compose up --build
   ```

   The Compose migration service uses `prisma migrate deploy` because startup
   should apply known migrations deterministically. It should not create new
   migrations or modify the schema interactively. Use `prisma migrate dev`
   outside Compose when a schema change needs to be developed.

4. Provision the system ledger accounts required for Paystack wallet funding:

   ```bash
   npm run prisma:seed-system-accounts
   ```

   This idempotently creates the `PAYSTACK_CLEARING_NGN` and
   `PAYSTACK_CLEARING_USD` system ledger accounts. These are ledger accounts,
   not customer wallets, and they must exist before a successful funding
   webhook can post its double-entry transaction.

5. Start the development server:

   ```bash
   npm run start:dev
   ```

The API is available at `http://localhost:5000` by default. The port can be changed with `PORT`.

## Production Docker deployment

Production uses the `production` Dockerfile stage for the API and a separate
`migration` stage for the one-time Prisma migration job. PostgreSQL is expected
to be an externally managed database with backups, restricted network access,
monitoring, and recovery procedures.

Copy `.env.production.example` to `.env.production`, replace every placeholder,
and provide the file through your deployment secret store. Never commit
`.env.production` or real production credentials.

Start the production stack with:

```bash
docker compose -f compose.production.yaml up -d --build
```

The API starts only after the migration job completes successfully. The API
image does not run migrations, so multiple API replicas cannot race to update
the schema. TLS, DNS, and reverse proxying should be provided by the hosting
platform or load balancer in front of the API.

To stop the stack:

```bash
docker compose -f compose.production.yaml down
```

## Production database migrations

Production deployments should run migrations once as a deployment step before
starting or updating API instances:

```bash
npx prisma migrate deploy --schema src/lib/prisma
```

Do not run `prisma migrate dev` in production, and do not run migrations
independently in every API replica. `migrate deploy` only applies committed
migrations and is safe for a non-interactive deployment job.

The production Compose migration job uses `prisma migrate deploy`, which only
applies committed migrations. Do not run `prisma migrate dev` in production or
run migrations independently in every API replica.

The PostgreSQL service in `compose.yaml` remains intended for local development
and controlled self-hosting.

## API documentation

API routes use the `/api/v1` version prefix. Swagger UI is available at:

```text
http://localhost:5000/docs
```

Current routes include:

| Area     | Method | Route                               | Authentication |
| -------- | ------ | ----------------------------------- | -------------- |
| Health   | GET    | `/`                                 | Public         |
| Auth     | POST   | `/api/v1/auth/login`                | Public         |
| Users    | POST   | `/api/v1/users`                     | Public         |
| Users    | POST   | `/api/v1/users/verify-email`        | Public         |
| Users    | POST   | `/api/v1/users/resend-verification` | Public         |
| Users    | GET    | `/api/v1/users`                     | Required       |
| Profiles | GET    | `/api/v1/users/profile`             | Required       |
| Wallets  | POST   | `/api/v1/wallet`                    | Required       |
| Wallet funding | POST | `/api/v1/wallet/fund`          | Required       |
| Internal transfers | POST  | `/api/v1/transfers/internal`   | Required       |
| Transactions | GET | `/api/v1/transactions`              | Required       |
| Transactions | GET | `/api/v1/transactions/:transactionId` | Required     |
| Webhooks | POST | `/api/v1/webhooks`                    | Provider signature |
| KYC      | POST   | `/api/v1/kyc/:userId`               | Required       |
| KYC      | GET    | `/api/v1/kyc/:userId`               | Required       |
| KYC      | PATCH  | `/api/v1/kyc/:userId/review`        | Required       |
| Roles    | POST   | `/api/v1/roles`                     | Required       |
| Roles    | GET    | `/api/v1/roles`                     | Required       |
| Roles    | GET    | `/api/v1/roles/:id`                 | Required       |
| Roles    | PATCH  | `/api/v1/roles/:id`                 | Required       |
| Roles    | DELETE | `/api/v1/roles/:id`                 | Required       |
| Roles    | POST   | `/api/v1/roles/:id/permissions`     | Required       |
| Roles    | DELETE | `/api/v1/roles/:id/permissions`     | Required       |
| Roles    | POST   | `/api/v1/roles/assign-user`         | Required       |
| Roles    | POST   | `/api/v1/roles/revoke-user`         | Required       |
| Roles    | GET    | `/api/v1/roles/users/:userId`       | Required       |
| Permissions | POST | `/api/v1/permissions`             | Required       |
| Permissions | GET  | `/api/v1/permissions`             | Required       |
| Permissions | GET  | `/api/v1/permissions/:id`         | Required       |
| Permissions | PATCH| `/api/v1/permissions/:id`         | Required       |
| Permissions | DELETE| `/api/v1/permissions/:id`        | Required       |

Successful responses follow this shape:

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {}
}
```

Errors follow this shape:

```json
{
  "success": false,
  "message": "A safe, user-facing error message",
  "code": "ERROR_CODE",
  "errors": []
}
```

Authentication cookies are HTTP-only. Swagger is configured to send credentials when testing protected endpoints.

### Role-Based Access Control (RBAC)

The platform provides fine-grained authorization using double-entry decoupled roles and permissions:

- **Permissions**: Defined as `resource:action` (e.g. `users:create`, `transfers:read`, `settlements:approve`).
- **Roles**: Groups of permissions (e.g. `CUSTOMER`, `MERCHANT`, `SUPPORT`, `FINANCE_OFFICER`, `ADMIN`, `SUPER_ADMIN`).
- **System Role Safeguards**: Roles flagged with `isSystem: true` are core platform roles and cannot be deleted or have their unique code altered via the API.
- **Assignment Integrity**: A custom role cannot be deleted if active users are currently assigned to it.
- **User Registration**: New users are automatically assigned the default `CUSTOMER` role upon registration inside an atomic database transaction. Public self-registration allows specifying an optional non-privileged role (such as `MERCHANT`), while attempts to self-assign administrative roles (`ADMIN`, `SUPER_ADMIN`, `SUPPORT`, etc.) are rejected with `403 Forbidden`.

Example user role assignment request (`POST /api/v1/roles/assign-user`):

```json
{
  "userId": "4b0ebf08-1c4c-4a7d-8b0a-9f4d42c1f4bc",
  "roleId": "c2d1f7f5-7f87-45ed-86d1-4f3f6a5c4e01",
  "expiresAt": "2027-12-31T23:59:59.000Z"
}
```

### Wallet accounts

`POST /api/v1/wallet` provisions one balance and one customer-facing account
number for every supported currency. Account numbers are generated by the
server, are globally unique 10-digit strings, and cannot be supplied or changed
by clients.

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

The customer-facing `accountNumber` is separate from the internal ledger
`code`. Ledger codes remain stable identifiers used for accounting and system
account lookups; they must not be treated as customer account numbers.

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

Paystack wallet funding uses amounts in the smallest currency unit. The
Paystack `charge.success` webhook must contain the same provider reference,
amount, and currency as the initialized transaction. The funding workflow
posts a debit to the matching Paystack system ledger account and a credit to
the customer wallet ledger account. The transaction row is locked while the
ledger posting is performed so concurrent webhook deliveries cannot post the
same funding twice.

All payment providers send callbacks to the single public endpoint `POST /api/v1/webhooks`. The webhook module identifies the provider from provider-specific signature headers, verifies the raw request body, persists the webhook event for deduplication, and delegates payment settlement to the wallet-funding workflow. Webhook controllers do not accept provider identity from the request body.

For Paystack, configure the webhook URL as:

```text
POST /api/v1/webhooks
Header: x-paystack-signature: <Paystack HMAC-SHA512 signature>
```

The endpoint is public but rejects requests with an invalid signature. Repeated
events are acknowledged as duplicates and do not create additional ledger
entries.

## Database and money-handling rules

- PostgreSQL is the source of truth.
- IDs are UUIDs and database fields use snake_case mappings.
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

The wallet-ledger schema and customer account-number sequence are applied through the Prisma migrations `20260927110000_wallet_ledger_refactor` and `20261109120000_add_ledger_account_number`. During development, generate the client and apply development migrations with:

```bash
npx prisma generate --schema src/lib/prisma
npx prisma migrate dev --schema src/lib/prisma
npm run prisma:seed-system-accounts
```

For the project's detailed standards, see [API_GUIDELINES.md](API_GUIDELINES.md), [BUSINESS_RULES.md](BUSINESS_RULES.md), [DATABASE_GUIDELINES.md](DATABASE_GUIDELINES.md), and [AGENTS.md](AGENTS.md).

## Development commands

```bash
npm run start:dev   # Start in watch mode
npm run build       # Compile the application
npm run start:prod  # Start the compiled application
npm run prisma:seed-system-accounts # Build and seed Paystack system accounts
npm run test        # Run unit tests
npm run test:e2e    # Run end-to-end tests
npm run test:cov    # Generate coverage
npm run lint        # Run ESLint with safe fixes
npm run format      # Format source and test TypeScript files
```

Run tests after changes to services, validation, authentication, database access, or request handling. Financial workflows should include transaction, idempotency, rollback, and balance-integrity tests as they are introduced.

## Security and configuration

- Keep `.env` and all credentials outside version control.
- Use strong, unique JWT secrets of at least 32 characters.
- Do not expose database errors, secrets, password hashes, OTPs, or provider credentials in API responses or logs.
- Validate request bodies, parameters, queries, and headers at the application boundary.
- External providers must be verified, persisted, retried safely, and logged with correlation context.

## Roadmap

Planned areas include:

- Withdrawals, refunds, and settlements with the same ledger and idempotency guarantees
- Idempotent funding, withdrawals, refunds, and settlements
- Refresh-token session management and revocation
- Role-based access control and administrative workflows
- Queue-based webhook processing and additional payment-provider adapters
- Notifications and provider integrations
- Immutable audit logging
- Production Docker, RabbitMQ, Redis, BullMQ, CI/CD, rate limiting, Helmet, and operational observability

## Documentation maintenance

Update this README whenever a module, route, environment variable, migration workflow, payment provider, or operational dependency changes. Each new financial feature should document its endpoint, authentication, idempotency behavior, transaction type, ledger effect, webhook behavior, and response shape. Keep Swagger DTOs and this README synchronized.
