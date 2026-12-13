# TractionDiff Agent Reach Bridge

Read-only Python FastAPI sidecar that wraps **Agent Reach** (`Panniantong/Agent-Reach`) for TractionDiff's live X, Reddit, and web extraction fallback.

## Rules & Security

- **Install strictly from GitHub archive (NOT PyPI), pinned to a reviewed commit:**
  ```bash
  pip install https://github.com/Panniantong/agent-reach/archive/3bf3f00078d32d023b3ee150906e7cd006312e8a.zip
  ```
- **Burner accounts only:** Configure secondary/burner cookies inside Agent Reach (`xreach`, `rdt-cli`)—never personal founder accounts.
- **Read-only enforcement:** Only `GET /health` and read-only `/scrape/*` endpoints exist. Zero posting, replying, or DM routes are implemented.
- **Auth:** All routes require `Authorization: Bearer <AGENT_REACH_BRIDGE_SECRET>` verified with constant-time comparison.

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

Point `AGENT_REACH_BRIDGE_URL` to your deployed HTTPS URL. When `AGENT_REACH_BRIDGE_URL` is unset (for example on default Vercel previews), TractionDiff automatically falls back to Serper.dev, HN Algolia, Firecrawl, and Jina Reader with zero errors.
