# Optional account service

## Decision and deployment

The guest path stores learning data in IndexedDB. The optional account service uses one Node 24 process and one local SQLite database. There is no Supabase project, cloud key, service role or RLS layer. Access is scoped to an authenticated row inside the application. The server also serves the production build and narrow [public archive endpoints](providers.md).

```sh
npm ci
npm run build
npm start
```

Open http://127.0.0.1:4173. For development, start the server first and run `npm run dev` in another shell. Vite proxies `/api` to port 4173. No secrets are required. The default database is `data/tempofoil.sqlite` relative to the project. Use `DATA_DIR` for a persistent private directory outside the web root and `PORT` for the loopback port. Tests use `DATA_DIR=:memory:`. Do not store personal data in that mode. The production CLI sets umask 077. Guest storage and the optional API are independent.

For devices on separate networks, the operator must provide an authorized private HTTPS endpoint. The process listens exclusively on 127.0.0.1. Set `PUBLIC_ORIGIN` to an exact, canonical HTTPS origin without a trailing slash. Forward requests over loopback from a trusted TLS terminator preserving Host and Origin. This enables Secure host-only cookies. Enforce HTTPS, route limits, storage quotas, protected backups and log redaction at that boundary. Keep the service private and single-instance. No hosted deployment, certificate, monitoring service or backup service is included. SQLite on Node 24.14 emits an experimental API warning. Pin and retest before upgrading.

## Wire contract

[Client](../src/infrastructure/account.ts) and [server](../server/account.mjs) exchange same-origin JSON. Every endpoint requires the custom `X-Tempofoil: 1` header. Writes require an exact matching Origin and JSON content type where a body is consumed. The server verifies Fetch Metadata when present and sends no cross-origin permission. Client requests prohibit redirects. Responses disable storage in HTTP caches.

| Route | Input | Response |
| --- | --- | --- |
| POST /api/register | username and password | New session and snapshot with revision 0 and null data |
| POST /api/login | username and password | Fresh session and current snapshot |
| GET /api/account | Session cookie | Exportable snapshot with username, revision and data |
| PUT /api/account | Session, username, expected revision, data object | Updated snapshot with incremented revision |
| POST /api/logout | Session | Revokes this cookie and server session |
| DELETE /api/account | Session, username and password | Deletes the account, snapshot and all sessions |

Login names contain 3–32 ASCII letters, numbers, underscores or hyphens. Comparison is case-insensitive. Password length is 12–128 characters in JS string units. Use a unique Tempofoil password. No email, verification, recovery channels, OAuth or MFA are configured. Do not reuse provider credentials. Account creation is available to anyone who can access the private origin. Password and login request bodies are limited to 2 KiB. Upload requests are limited to 8 MiB including the envelope. Nested objects deeper than 40 and prototype-sensitive keys are rejected. Client restoration validates the versioned application schema and legal game content in [profile.ts](../src/application/profile.ts). Treat downloaded data as untrusted. The server stores an opaque JSON object and does not adjudicate chess data.

Typical failures are HTTP 400/415 for invalid input, 401 for bad credentials or expired sessions, 403 for origin failures, 409 for a taken name or snapshot conflict, 413 for excessive size and 429 for rate limits. The process admits 120 account requests and 12 authentication attempts per socket peer per minute, with two simultaneous password derivations process-wide. A reverse proxy shares a peer quota across its callers. This is suitable for a small private host. Multi-instance scaling needs a shared limiter and database strategy.

## Sync, deletion and privacy

1. Register or sign in, export a safety copy in Settings and confirm Upload. On a second device using the same server, sign in and confirm Download to replace the local profile. Changes made offline stay in IndexedDB until the next explicit upload. There is no background sync.
2. The database applies a single compare-and-swap update by authenticated user ID and revision. A stale upload or different logged-in username fails closed. After a conflict, export local progress, then download the latest snapshot and deliberately reconcile the files. There is no automatic combining of two offline histories. Confirming download or upload replaces the corresponding snapshot.
3. Signing out revokes this session and leaves local progress available. Server account deletion requires a password and cascades all sessions. Erasing local data is separate, as are browser downloads and copies on other devices. Local data is shared by all users of the same browser profile and origin. Use separate browser profiles on shared computers. The operator controls retained backups.
4. Stored data includes the name, salted password verifier, session digests and the learner's explicitly uploaded snapshot. The snapshot can include games, notes and analyses. It is readable to the host administrator. Enable disk encryption and protect exports. No end-to-end encryption or telemetry is supplied.

## Schema and safeguards

[Version 1 schema](../server/schema.sql) is applied transactionally on first startup. Existing databases at v1 are reused and unrecognized versions fail startup. Users have a unique normalized name, generated ID, 16-byte salt, 32-byte verifier, monotonic revision and size-constrained JSON. Sessions have a primary-key digest, indexed expiry and indexed user foreign key with delete cascade. Foreign keys and SQLite secure-delete are enabled. Secure-delete does not erase backups or guarantee media sanitization.

Password verification uses asynchronous Node scrypt with N=32768, r=8, p=3 and constant-time comparison. Credentials never enter URLs. Session tokens are 32 random bytes and only their SHA-256 digests are stored. Sessions expire after seven days, checked on every protected request. Login rotates tokens, prunes expired sessions and revokes the previous browser session. Cookies are HttpOnly and SameSite Strict, with the Secure and __Host- protections enabled for the configured HTTPS mode. HTTP loopback is intended for local testing only. Local cookies are not isolated between ports on the same host. Avoid untrusted local servers.

The service uses parameterized SQL, a strict Host check, restrictive CSP with WASM enabled, no foreign script execution, no framing and a MIME allowlist confined to real files inside the build directory. Its default logs contain no usernames, request bodies, cookies or public query paths. Before a migration or release, stop the private process, create an access-controlled database backup, test restoring it into a separate directory, run the account suite and resume only after successful checks. A restored backup may revive sessions. Invalidate those sessions during recovery.

References checked 2026-12-27 include [Node SQLite](https://nodejs.org/download/release/latest-v24.x/docs/api/sqlite.html), [Node cryptography](https://nodejs.org/download/release/latest-v24.x/docs/api/crypto.html), [OWASP password storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html), [session management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) and [CSRF defenses](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html).

The command `npx vitest run test/account.test.mjs` starts isolated loopback servers and checks cross-user isolation, stale/concurrent revisions, re-login, export, password-confirmed deletion, session revocation, restart persistence, request restrictions, throttling, static confinement and public adapter restrictions. The test uses temporary databases and synthetic credentials. It does not validate any off-device host or production network.
