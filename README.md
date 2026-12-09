# KASTINE-MD

**An independent, multi-user WhatsApp automation starter by Kastine Augak.** KASTINE-MD is designed around isolated user sessions, phone-number pairing, a lightweight mobile-first control panel, and a future authenticated multi-node architecture.

This is a clean-room project inspired by common WhatsApp MD bot feature categories. It does not copy the obfuscated source of another bot.

## Project status

**Version:** 0.1.0 — foundation release  
**Status:** Early development / not production-ready

### Included in this release
- SQLite user records and hashed bearer-token authentication.
- Isolated Baileys authentication directory for each provisioned user.
- Phone-number pairing-code and QR pairing flow.
- A configured-node registry and server selector (this release runs one local node).
- Mobile-first web control panel.
- Health endpoint, basic HTTP security headers, Dockerfile and CI syntax checks.
- CLI user provisioning; public self-registration is not enabled.

### Not yet implemented
- Remote worker registration, node-to-node authentication and distributed session scheduling.
- The complete JAWAD-MD-style command catalogue and plugin ecosystem.
- Admin web console, user self-service, quotas, audit logs and operational monitoring.
- Production-grade rate limiting, encrypted credential storage/backups and full security review.

Do not present the server selector as multi-region infrastructure yet: only the configured local node is available in this starter release.

## Requirements

- Node.js 20 or newer.
- Persistent writable storage for `DATA_DIR`.
- A host that supports long-running Node.js processes and outbound WebSocket connections.

A free hosting tier is not guaranteed to provide persistent storage, WebSockets or always-on execution. A sleeping or ephemeral host can interrupt WhatsApp sessions.

## Quick start

```bash
cp .env.example .env
# Set INVITE_SECRET to a random value of at least 24 characters.
npm install
npm run user:create -- YOUR_INVITE_SECRET "Test user"
npm start
```

Open http://localhost:3000 and sign in with the one-time token printed by the user creation command. The token is shown only once.

## Environment variables

| Variable | Purpose |
|---|---|
| `INVITE_SECRET` | Protects CLI user provisioning |
| `PORT` | HTTP port (default: 3000) |
| `HOST` | Bind address (default: 0.0.0.0) |
| `DATA_DIR` | Persistent database and session directory |
| `NODE_ID` | Identifier for the local worker |
| `NODE_LABEL` | Human-readable worker name |

## API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Service health and version |
| POST | `/api/login` | Validate an access token |
| GET | `/api/nodes` | List configured nodes (authenticated) |
| GET | `/api/session` | Current user's session status |
| POST | `/api/session/pair` | Start WhatsApp pairing |
| DELETE | `/api/session` | Disconnect the current user's session |

Session endpoints require `Authorization: Bearer <token>`.

## Docker

```bash
docker build -t kastine-md .
docker run --name kastine-md --env-file .env -p 3000:3000 -v kastine-data:/app/data kastine-md
```

Keep the mounted data volume private and persistent. Never publish session files or tokens.

## Security, privacy and responsible use

- Connect only a WhatsApp account you own or are explicitly authorized to manage.
- Do not use the bot for spam, unsolicited bulk messaging, harassment or evading platform restrictions.
- Treat `data/` as highly sensitive: it contains WhatsApp authentication credentials.
- Never commit `.env`, database files, tokens or session directories.
- Use HTTPS in any public deployment.
- Before public multi-user launch, add rate limits, node authentication, encrypted credential backups, account quotas, audit logs, monitoring and a verified data-deletion process.
- This project uses Baileys, an unofficial WhatsApp Web integration. It is not affiliated with, endorsed by or supported by WhatsApp or Meta. Protocol changes may break connections, and WhatsApp may restrict accounts using unofficial automation.

## Roadmap

1. Test and stabilize pairing on a persistent host.
2. Build authenticated remote-node registration and health checks.
3. Add a permission-aware command registry and plugin loader.
4. Implement command families: AI, Anime, Audio, Download, Fun, Group, Logo, Main, Other, Owner, Search, Setting, Settings, Sound, Tools and Utility.
5. Add an admin dashboard, user management, quotas, rate limits and audit logs.
6. Add deployment automation, monitoring and security hardening.
7. Complete multi-user and reconnection testing before a stable release.

## Contributing

Issues and focused pull requests are welcome. Please do not include personal WhatsApp credentials, session files or private message content in bug reports.

## License

MIT. See [LICENSE](LICENSE).

---

Built by **Kastine Augak** — Technology, Innovation & Digital Media.
