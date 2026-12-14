# Deployment and Environment Configuration

[Back to README](../README.md)

## 1. Deployment Architecture

The internal application uses Tencent CloudBase
as its managed backend infrastructure.

| Component | Environment |
|---|---|
| Mini Program | WeChat Developer Tools |
| Cloud Functions | CloudBase Node.js 24.11 |
| Database | PostgreSQL 17 |
| CMS | CloudBase Static Hosting |
| Authentication | CloudBase Authentication |

## 2. Prerequisites

- WeChat Developer Tools
- Node.js
- npm
- CloudBase CLI
- PostgreSQL-compatible CloudBase environment
- Python 3 for documentation generation
- Git for version control

## 3. Environment Configuration

The public repository uses placeholder configuration.

| Configuration | Public Value |
|---|---|
| CloudBase environment | YOUR_CLOUDBASE_ENV_ID |
| Mini Program AppID | touristappid |
| Cloud region | ap-shanghai |
| University records | Synthetic examples |
| Admission region | Demo region |

Replace placeholders with authorized environment values
when preparing an independent deployment.

Never commit production credentials or service-role keys.

## 4. Database Initialization

Database definitions are separated by responsibility.

| File | Purpose |
|---|---|
| 01_schema.sql | Base table definitions |
| 02_constraints.sql | Keys, constraints and indexes |
| 03_functions.sql | Database functions |
| 04_views.sql | Database views |
| 05_triggers.sql | Database triggers |

These files represent a sanitized schema snapshot.

They are not a complete secure installation package.

Before exposing a database to application traffic:

- Review database functions and dependencies.
- Configure database roles and permissions.
- Enable appropriate Row-Level Security.
- Restrict privileged function execution.
- Configure authentication and administrative identities.
- Verify access using separate authorized and unauthorized roles.

Production security configuration and private data
are intentionally excluded from this repository.

## 5. Cloud Functions

Two independent services are maintained:

- futureCatalog: information retrieval.
- futureAdmin: authenticated administration.

Dependencies are managed using npm and package-lock.json.

The internal development workflow uses esbuild
to bundle cloud function dependencies.

Example build command, executed within a function directory:

```bash
npm ci
npx esbuild index.js --bundle --platform=node --target=node24 --format=cjs --outfile=dist/index.js
node --check dist/index.js
```

CloudBase CLI deployment requires an independently
configured and authorized environment.

Example deployment command:

```bash
tcb fn deploy futureCatalog --dir ./dist --install-dependency false --force
```

Review the target environment before deployment.

Do not deploy this portfolio snapshot over
an existing production environment.

## 6. Mini Program

Import the project into WeChat Developer Tools.

Configure an authorized AppID and associate it
with the intended CloudBase environment.

Validate:

- Application initialization
- Cloud function connectivity
- Search and browsing
- Detail pages
- Local favorites
- Chart rendering
- Missing-data states

The public edition contains synthetic local university
records and illustrative chart scenarios.

Complete cloud-backed functionality requires
a configured database and backend.

## 7. CMS

The CMS is implemented as a browser-based application
using HTML, CSS, JavaScript and CloudBase Web SDK.

It does not require a separate application server.

Before deployment:

- Configure CloudBase Authentication.
- Disable unintended public registration.
- Register authorized CMS identities.
- Configure administrator and editor roles.
- Verify server-side authorization.
- Verify approval and rejection workflows.

## 8. Release Verification

| Verification | Required |
|---|---|
| Database schema restoration | Yes |
| Database permissions | Yes |
| Dependency security | Yes |
| Authentication | Yes |
| CMS role isolation | Yes |
| Publication status filtering | Yes |
| Frontend compilation | Yes |
| Real-device testing | Yes |
| Backup restoration | Yes |

## 9. Deployment Status

The original internal beta has been deployed and
functionally tested in its development environment.

The sanitized public edition has not yet completed
independent deployment or database restoration testing.

This guide documents the architecture and intended
deployment process rather than guaranteeing
a production-ready installation.