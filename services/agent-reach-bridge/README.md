# TractionDiff Agent Reach Bridge

Read-only Python FastAPI sidecar that wraps **Agent Reach** (`Panniantong/Agent-Reach`) for TractionDiff's live X, Reddit, and web extraction fallback.

## Rules & Security

- **Install strictly from GitHub archive (NOT PyPI), pinned to a reviewed commit:**
  ```bash
  pip install https://github.com/Panniantong/agent-reach/archive/3bf3f00078d32d023b3ee150906e7cd006312e8a.zip
  ```
- **Burner accounts only:** Configure secondary/burner cookies inside Agent Reach (`xreach`, `rdt-cli`)—never personal founder accounts.
- **Read-only enforcement:** Only `GET/HEAD /ping`, `GET /health`, and read-only `/scrape/*` endpoints exist. Zero posting, replying, or DM routes are implemented.
- **Auth:** `/health` and `/scrape/*` require `Authorization: Bearer <AGENT_REACH_BRIDGE_SECRET>` verified with constant-time comparison. `/ping` is a minimal unauthenticated liveness probe (`{"ok": true, "status": "awake"}`) for Render health checks and keep-alive pings.

## Local Development

```bash
cd services/agent-reach-bridge
python -m venv .venv
source .venv/bin/activate
pip install https://github.com/Panniantong/agent-reach/archive/3bf3f00078d32d023b3ee150906e7cd006312e8a.zip
pip install -r requirements.txt
export AGENT_REACH_BRIDGE_SECRET="replace-with-32-byte-secret"
uvicorn main:app --host 127.0.0.1 --port 8080
```

Then set in TractionDiff `.env.local`:

```env
AGENT_REACH_BRIDGE_URL=http://127.0.0.1:8080
AGENT_REACH_BRIDGE_SECRET=replace-with-32-byte-secret
```

## VPS / Railway / Render Deployment

```bash
docker build -t tractiondiff-agent-reach .
docker run -p 8080:8080 -e AGENT_REACH_BRIDGE_SECRET="$AGENT_REACH_BRIDGE_SECRET" tractiondiff-agent-reach
```

### Keeping Render Free Tier Awake

Render free web services spin down after 15 minutes without inbound HTTP requests. This service prevents idle sleep in two ways:

1. **In-process self-ping (`RENDER_EXTERNAL_URL` / `KEEP_ALIVE_URL`):** Every `KEEP_ALIVE_INTERVAL_SECONDS` (default `600`, clamped to `60..840`), the FastAPI lifespan loop sends `GET /ping` to `KEEP_ALIVE_URL` or Render's auto-injected `RENDER_EXTERNAL_URL`. Set `KEEP_ALIVE_ENABLED=false` to disable.
2. **External GitHub Actions cron (`.github/workflows/keep-bridge-awake.yml`):** Pings `${AGENT_REACH_BRIDGE_URL}/ping` every 10 minutes (`*/10 * * * *`) once you add `AGENT_REACH_BRIDGE_URL` under GitHub **Settings -> Secrets and variables -> Actions -> Variables** (or **Secrets**).

A root `render.yaml` blueprint is included with `healthCheckPath: /ping`. Point `AGENT_REACH_BRIDGE_URL` to your deployed HTTPS URL. When `AGENT_REACH_BRIDGE_URL` is unset (for example on default Vercel previews), TractionDiff automatically falls back to Serper.dev, HN Algolia, Firecrawl, and Jina Reader with zero errors.
