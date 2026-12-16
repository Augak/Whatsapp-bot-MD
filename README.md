<p align="center">
  <img src="docs/brand.svg" alt="KASTINE-MD — independent WhatsApp session manager" width="100%">
</p>

<p align="center">
  <strong>An independent, multi-user WhatsApp automation starter.</strong><br>
  Phone pairing · isolated sessions · a small mobile-first control panel
</p>

<p align="center">
  <code>Node.js 20+</code> &nbsp;·&nbsp; <code>Baileys</code> &nbsp;·&nbsp; <code>SQLite</code> &nbsp;·&nbsp; <code>MIT</code>
</p>

> **Early foundation release · v0.1.0 · Not production-ready.** This release runs one configured local node. The node selector is groundwork, not a multi-region or distributed service.

KASTINE-MD is a clean-room project inspired by common WhatsApp MD bot feature categories. It does not copy another bot’s obfuscated source.

## What works today

- CLI-created users with hashed bearer-token authentication; public self-registration is off.
- Separate Baileys authentication directories for provisioned users.
- Pairing by phone-number code or QR.
- A mobile-first web control panel and a configured-node registry (one local node in this release).
- Health endpoint, basic HTTP security headers, Dockerfile, and CI syntax checks.

## Start locally

**You’ll need** Node.js 20+, persistent writable storage, and a host that allows long-running Node.js processes and outbound WebSocket connections. Free hosting tiers may sleep or discard storage, which can interrupt sessions.

```bash
cp .env.example .env
# Set INVITE_SECRET to a random value of at least 24 characters.
npm install
npm run user:create -- YOUR_INVITE_SECRET "Test user"
npm start
```

Open `http://localhost:3000` and sign in with the one-time token printed by user creation. **The token is shown only once.**

### Configuration

| Variable | Purpose |
| --- | --- |
| `INVITE_SECRET` | Protects CLI user provisioning |
| `PORT` / `HOST` | HTTP listen port (`3000`) and address (`0.0.0.0`) |
| `DATA_DIR` | Persistent database and session directory |
| `NODE_ID` / `NODE_LABEL` | Identifier and display name for the local node |

### Docker

```bash
docker build -t kastine-md .
docker run --name kastine-md --env-file .env -p 3000:3000 -v kastine-data:/app/data kastine-md
```

Keep the mounted volume private and persistent. Never publish its session files or tokens.

## HTTP surface

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Service health and version |
| `POST` | `/api/login` | Validate an access token |
| `GET` | `/api/nodes` | List configured nodes (authenticated) |
| `GET` | `/api/session` | Read the current user’s session status |
| `POST` | `/api/session/pair` | Start WhatsApp pairing |
| `DELETE` | `/api/session` | Disconnect the current user’s session |

Session endpoints require `Authorization: Bearer <token>`.

## Not in this release

Remote worker registration and node-to-node authentication, distributed session scheduling, the full JAWAD-MD-style command catalogue and plugin ecosystem, admin console, self-service, quotas, audit logs, and operational monitoring are not implemented. Before a public multi-user launch, the project still needs production-grade rate limiting, encrypted credential storage and backups, and a full security review.

## Responsible use & privacy

- Connect only an account you own or are explicitly authorized to manage. Do not use this project for spam, unsolicited bulk messaging, harassment, or evasion of platform restrictions.
- Treat `data/` as highly sensitive: it contains WhatsApp authentication credentials. Never commit `.env`, databases, tokens, or session directories. Use HTTPS for public deployments.
- This project uses Baileys, an unofficial WhatsApp Web integration. It is not affiliated with, endorsed by, or supported by WhatsApp or Meta. Protocol changes can break connections, and WhatsApp may restrict accounts using unofficial automation.

## Where it could go

Stabilize pairing on persistent hosts; add authenticated remote nodes and health checks; build a permission-aware command registry and plugin loader; then add admin tools, quotas, rate limits, audit logs, monitoring, and security hardening. Multi-user and reconnection testing is needed before a stable release.

## Contributing & license

Focused issues and pull requests are welcome. Please do not include WhatsApp credentials, session files, or private message content in bug reports. Released under the [MIT License](LICENSE).

---

Built by **Kastine Augak** · Technology, Innovation & Digital Media
