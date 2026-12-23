# MMS Fastigheter

Corporate real estate website and content management system for MMS Fastigheter, a property owner and developer in Skåne, Sweden. The public website is in Swedish; the administration panel allows authorised staff to manage content without editing source code.

## Features

- Property catalogue with filtering, property detail pages and related listings.
- Development project listings and detail pages.
- Company information, staff profiles and project contact details.
- Contact and tenant fault-report forms, including image attachments for fault reports.
- Admin CMS for properties, projects, staff, media and company settings.
- Draft, published and archived content; public queries expose published objects only.
- Credentials-based authentication with TOTP two-factor authentication, recovery codes and session revocation.
- Server-side validation, rate limiting, Turnstile, and dynamic SEO metadata, sitemap and structured data.

## Technology stack

| Area | Technologies |
| --- | --- |
| Application | Next.js 16 (App Router), React 19, TypeScript |
| UI | Tailwind CSS 4, Radix UI, Lucide |
| Database | PostgreSQL, Prisma ORM 7, Prisma PostgreSQL adapter (Neon in hosted environments) |
| Authentication | Auth.js, bcryptjs, TOTP, QR codes |
| Validation and abuse protection | Zod, Upstash Redis, Cloudflare Turnstile |
| Media | Vercel Blob, Sharp |
| Email | Nodemailer / SMTP |
| Testing | Vitest, Playwright (Chromium) |
| CI/CD | GitHub Actions, Vercel |

## Repository structure

```text
.github/workflows/      CI and end-to-end testing workflows
e2e/                    Playwright browser tests
prisma/                 Database schema, migrations and seed scripts
public/                 Static website assets
src/
  actions/              Server Actions
  app/
    (website)/          Public pages
    admin/              Admin login, enrolment and protected CMS pages
  components/           Public and administrative UI components
  config/               Website configuration
  data/                 Initial content used by seed scripts
  lib/
    admin/              Administrative data access
    auth/               Authentication and account security
    media/              Media management
    public/             Published content, caching and SEO
    security/           Rate limiting and form protection
    validations/        Input validation
  types/                Shared TypeScript types
prisma.config.ts        Prisma CLI configuration
vitest.config.ts        Unit test configuration
playwright.config.ts    Browser test configuration
```

Unit tests are colocated with the modules they cover in `src/**/*.test.ts`. The Prisma client is generated into `src/generated/prisma` and must not be committed. Playwright reports and test output are also excluded from version control.

## Local development

### Prerequisites

- Node.js 22.12 or newer within the 22.x release line (compatible with the locked Prisma version).
- npm and Git.
- A dedicated PostgreSQL development database, separate from production.
- Development credentials for any external services being tested.

### 1. Configure the environment

From the repository root:

```bash
cp .env.example .env.local
```

Fill in `.env.local` using the environment reference below. If you already have this file, do not overwrite it. Use a separate database, storage, Redis instance and test mail destination where applicable.

For a **new development environment**, generate two independent random values, one for `AUTH_SECRET` and one for `TWO_FACTOR_ENCRYPTION_KEY`. Run the following command twice and store the results separately in `.env.local`:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"
```

Never replace the 2FA encryption key for a database with enrolled users unless you have a planned recovery or key migration procedure. Existing encrypted TOTP secrets depend on that key. Do not copy production secrets into a local development environment.

### 2. Install dependencies

```bash
npm ci
npm run db:generate
```

`npm ci` also generates the Prisma client through the `postinstall` script. Prisma CLI configuration is in `prisma.config.ts`, which loads `.env.local`.

### 3. Initialise a new development database

Only run these commands against a verified development database:

```bash
npm run db:deploy
npm run db:seed
```

The first command applies existing migrations. The second creates missing initial company settings, staff, properties and projects from `src/data`. It is not a production content update mechanism. Skip seeding when using an existing populated database unless the initial records are intentionally needed.

### 4. Create an administrator

Set `ADMIN_EMAIL`, `ADMIN_PASSWORD` and optionally `ADMIN_NAME` in `.env.local` for the one-time setup. The password must have at least 16 characters and must not exceed 72 UTF-8 bytes.

```bash
npm run db:seed-admin
```

The script creates an administrator and prints a private activation code that expires after 24 hours. An existing account is not silently overwritten. Keep the activation code and password out of shared logs, screenshots and Git history.

Start the application and open `/admin/setup-2fa`. Complete the enrolment using the account credentials, activation code and an authenticator app. Sign in at `/admin/login` with the password and TOTP code. Generate and securely store recovery codes using the admin security page (`/admin/sakerhet`).

If an active account has not yet enrolled in 2FA and its activation code has expired, a new code can be issued explicitly:

```bash
npm run db:seed-admin -- --reissue-enrollment
```

This does not reset an already enrolled account. Remove `ADMIN_PASSWORD` from the local environment file when provisioning is complete.

### 5. Start the website

```bash
npm run dev
```

- Public website: <http://localhost:3000>
- Admin login: <http://localhost:3000/admin/login>
- Prisma Studio: `npm run db:studio` (development database only).

## Environment variables

Use `.env.example` as the list of supported settings. Keep actual secrets in local environment files or the hosting platform's secret configuration. Only variables prefixed with `NEXT_PUBLIC_` are intended for exposure to the browser.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string used by Prisma and the seed scripts. |
| `AUTH_URL` | Application origin for authentication; use the actual origin of the environment. |
| `AUTH_SECRET` | Auth.js session secret. |
| `AUTH_TRUST_HOST` | Optional Auth.js host trust setting, enabled for the isolated CI server. |
| `TWO_FACTOR_ENCRYPTION_KEY` | Base64-encoded 32-byte key used to encrypt TOTP secrets. |
| `AUTH_RATE_LIMIT_MODE` | `development` for the documented local no-Redis mode; `production` for hosted environments. |
| `FORM_SECURITY_MODE` | `development` with `next dev`; `production` for hosted environments. |
| `UPSTASH_REDIS_REST_URL` | Upstash Redis REST endpoint. |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash Redis REST credential. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Public Turnstile widget key. |
| `TURNSTILE_SECRET_KEY` | Server-side Turnstile verification secret. |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob credential for media operations. |
| `SMTP_HOST`, `SMTP_PORT` | SMTP server and port (587 by default; 465 uses implicit TLS). |
| `SMTP_USER`, `SMTP_PASS` | SMTP authentication credentials. |
| `MAIL_FROM` | Authorised sender email address. |
| `CONTACT_EMAIL` | Fallback recipient for the contact form if company email is absent in the CMS. |
| `NEXT_PUBLIC_SITE_URL` | Canonical website origin; also used in production Turnstile hostname validation. |
| `NEXT_PUBLIC_SITE_INDEXABLE` | `true` enables indexing; keep `false` for development and previews. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | One-time administrator provisioning. Not required by the deployed application. |

Fault reports use the maintenance email stored in the CMS. Contact enquiries use the company email stored in the CMS, falling back to `CONTACT_EMAIL`. Both forms send email directly; submissions are not retained in the database.

### Local form and authentication testing

When running on localhost without Redis, the local development settings in `.env.example` permit the relevant rate-limit checks to proceed. The authentication fallback additionally requires `AUTH_URL` to use a loopback host and the application not to be running on Vercel. The forms still require a valid Turnstile token. For `npm run dev`, use the official [Cloudflare Turnstile test keys](https://developers.cloudflare.com/turnstile/troubleshooting/testing/) and test SMTP credentials. Do not use dummy Turnstile keys or development security modes on hosted deployments.

## Available commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server. |
| `npm run lint` | Run ESLint. |
| `npm run typecheck` | Generate Next.js route types and run TypeScript checks. |
| `npm test` | Run Vitest unit tests once. |
| `npm run test:watch` | Run Vitest in watch mode. |
| `npm run test:e2e` | Build and start the application locally, then run Playwright tests. |
| `npm run test:e2e:ui` | Open the interactive Playwright test runner. |
| `npm run test:e2e:report` | Open the HTML report from the last Playwright run. |
| `npm run build` | Create a production build; a correctly configured database and environment may be needed. |
| `npm start` | Run the built production application. |
| `npm run db:generate` | Generate the Prisma client. |
| `npm run db:migrate` | Create and apply migrations during development. |
| `npm run db:deploy` | Apply existing migrations to the selected database. |
| `npm run db:seed` | Insert missing initial content. |
| `npm run db:seed-admin` | Provision an administrator. |
| `npm run db:studio` | Open Prisma Studio. |

## Development workflow

1. Create a feature, fix or test branch from the latest `main`.
2. Implement and review the change locally.
3. Run the relevant checks before pushing:

   ```bash
   npm run lint -- --ignore-pattern "src/generated/prisma/**"
   npm run typecheck
   npm test
   npm run test:e2e
   ```

4. Open a pull request and review the GitHub Actions results and Vercel preview.
5. Merge only after required checks and relevant manual tests pass.

Vercel handles application deployments. GitHub Actions validates code and browser behaviour; it does not deploy the site or migrate the production database.

## Testing

### Unit tests (Vitest)

Unit tests cover:

- Formatting and property catalogue filtering.
- Contact and fault-report validation.
- Authentication helpers, encryption, TOTP enrolment and recovery codes.
- Public form protection, Turnstile verification and Redis rate-limiting logic.

External services are mocked where required; unit tests do not need real service credentials.

```bash
npm test
npm run test:watch
```

### End-to-end tests (Playwright)

The browser test suite uses Chromium and contains 39 tests covering:

| Area | Scenarios |
| --- | ---: |
| Public page loading | 6 |
| Property search and filters | 4 |
| Desktop navigation | 4 |
| Mobile navigation and keyboard behaviour | 3 |
| Contact form | 3 |
| Fault-report form and image attachments | 4 |
| Unauthenticated access to protected admin routes | 11 |
| Admin login and 2FA interface | 4 |
| **Total** | **39** |

Install the browser once:

```bash
npx playwright install chromium
```

Use a dedicated, populated development database and valid development authentication configuration for local runs. Ensure that port 3100 is free and stop any other local Next.js process using the same build directory.

```bash
npm run test:e2e
```

Playwright builds the application and starts a local production server at <http://localhost:3100>. This tests the built application without deploying it. Mobile tests use a mobile-sized Chromium viewport.

Run a specific test file, open the interactive runner or inspect the report:

```bash
npm run test:e2e -- e2e/property-filters.spec.ts
npm run test:e2e:ui
npm run test:e2e:report
```

The current browser tests do not submit live enquiries or fault reports, send email, upload to Vercel Blob, consume recovery codes or sign in to a real administrator account. They check client-side form behaviour, filter controls, navigation, and unauthenticated route redirects. Successful sign-in, server-side authorisation and external service integrations still require separate testing.

### Continuous integration (GitHub Actions)

Two independent workflows are configured for pushes and pull requests targeting `main`:

| Workflow | Checks |
| --- | --- |
| `.github/workflows/ci.yml` | Dependency installation, ESLint, TypeScript and Vitest. |
| `.github/workflows/e2e.yml` | Isolated PostgreSQL service, Prisma migrations, seed data, production build and Playwright. Also supports manual runs. |

The browser workflow starts a temporary PostgreSQL 16 service, applies the repository's migrations and populates it using the existing seed script. It generates temporary authentication and encryption keys. It does not connect to the hosted production database or require production secrets, Redis, SMTP, Turnstile or Vercel Blob credentials. Live form submission is outside the scope of these CI tests.

Playwright creates an HTML report, with traces and screenshots retained on failure. The CI report artifact is retained for seven days.

After both workflows have passed on GitHub Actions, configure branch protection to require their successful checks before merging.

## Deployment on Vercel

- Connect the GitHub repository to Vercel and select Next.js as the framework.
- Use Node.js 22.x and the committed npm lockfile.
- Configure Production and Preview environment variables separately. Use isolated data stores and test mail destinations for previews.
- Use real Turnstile and Redis credentials, and production security modes for hosted deployments.
- Configure the canonical origin and indexing settings. Keep previews non-indexable. Production Turnstile validation checks the hostname against `NEXT_PUBLIC_SITE_URL` and the expected action, so a working preview must have a matching origin and allowed Turnstile hostname. Dynamically assigned preview URLs may require additional configuration or a separate code change.
- Apply reviewed database migrations in a controlled release step using `npm run db:deploy` against the intended database. Confirm backups and the target environment first. Never run `db:migrate` against production.
- Verify the production build and test the public pages, forms and CMS before switching the official domain. Preserve existing DNS mail records when changing domain configuration.

Do not put administrator bootstrap passwords, recovery codes, activation codes or production database credentials into CI logs or repository files. Protect production and preview secrets separately.

## Release checklist

- [ ] Lint, TypeScript, unit and end-to-end tests pass locally and in CI.
- [ ] Production build succeeds in the intended environment.
- [ ] Database migrations are reviewed and applied to the correct environment.
- [ ] Database backup and recovery options have been verified.
- [ ] Admin login, TOTP, recovery and session revocation work.
- [ ] Draft, published and archived content behaves as expected.
- [ ] Contact and fault-report emails reach the intended recipients, including test attachments.
- [ ] Turnstile and rate limiting work on the intended domain.
- [ ] Media upload, replacement and deletion work.
- [ ] Public pages, filters, keyboard navigation and mobile layouts are checked.
- [ ] Canonical URL, robots.txt, sitemap and indexing settings are correct.
- [ ] Production monitoring, account ownership and secret storage are agreed with the company.

## Maintenance

Company content is managed in the CMS. Schema changes must be accompanied by reviewed Prisma migrations. Keep dependency updates, access changes and deployment configuration under review. Store operational credentials in an approved password manager, and document backup and recovery procedures separately from this public-facing repository documentation.
