# Deploying TeamDesk

Target: the Simafri VPS the organisers gave team Smart coders (Ubuntu 24.04, 1 vCPU, 2 GB).

```bash
./deploy/deploy.sh
```

The script installs Node 22, copies the checkout to `/opt/teamdesk`, installs and builds, writes a
`.env` with a generated `SESSION_SECRET` (only the first time), seeds the demo data if there is no
database yet, then installs and restarts `deploy/teamdesk.service`.

The site answers on port 80, so the URL is `http://<server-ip>/`. The service runs `node server.mjs`, which is
the only place that knows the real client address: it drops whatever forwarding headers a caller sends, so the
per-IP rate limits cannot be dodged with a header. If you ever put a proxy in front, set `TRUST_PROXY=1` in
`.env` and have the proxy overwrite `X-Forwarded-For`. Judging runs 21-22 December and the
server is deleted on 23 December, so nothing here is meant to outlive the hackathon.

**Access.** The server accepts only the SSH public key the organisers were given at registration:

```
ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIPewuozgCOKAS1UfY0dGQRAvykugqVZXg9lwebkbqC1a abdallah@judgecraft-2026
```

The matching private key is `judgecraft_ed25519.txt` (his Drive). If the server does not accept it,
the organisers are holding an older key and need this one added.

Overrides: `HOST=root@1.2.3.4 SSH_PORT=22 KEY=~/.ssh/other ./deploy/deploy.sh`.
