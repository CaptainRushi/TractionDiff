from __future__ import annotations

import asyncio
import contextlib
import hmac
import ipaddress
import json
import logging
import os
import re
import socket
import subprocess
import time
from datetime import datetime, timezone
from threading import Lock
from typing import Any
from urllib.parse import quote, urlparse, urlunparse

import httpx
from fastapi import Depends, FastAPI, HTTPException, Request, Response, status
from pydantic import BaseModel, Field

logger = logging.getLogger("agent_reach_bridge")

_DEFAULT_KEEP_ALIVE_INTERVAL_SECONDS = 600
_MIN_KEEP_ALIVE_INTERVAL_SECONDS = 60
_MAX_KEEP_ALIVE_INTERVAL_SECONDS = 840


def _resolve_keep_alive_config() -> tuple[str | None, int]:
    enabled = os.getenv("KEEP_ALIVE_ENABLED", "true").strip().lower()
    if enabled in ("0", "false", "no", "off"):
        return None, _DEFAULT_KEEP_ALIVE_INTERVAL_SECONDS

    raw_url = (os.getenv("KEEP_ALIVE_URL") or os.getenv("RENDER_EXTERNAL_URL") or "").strip()
    if not raw_url:
        return None, _DEFAULT_KEEP_ALIVE_INTERVAL_SECONDS

    parsed = urlparse(raw_url)
    if parsed.scheme not in ("http", "https") or not parsed.netloc:
        return None, _DEFAULT_KEEP_ALIVE_INTERVAL_SECONDS

    try:
        interval = int(os.getenv("KEEP_ALIVE_INTERVAL_SECONDS", str(_DEFAULT_KEEP_ALIVE_INTERVAL_SECONDS)))
    except ValueError:
        interval = _DEFAULT_KEEP_ALIVE_INTERVAL_SECONDS

    interval = max(_MIN_KEEP_ALIVE_INTERVAL_SECONDS, min(_MAX_KEEP_ALIVE_INTERVAL_SECONDS, interval))
    return raw_url.rstrip("/"), interval


async def _ping_once(client: httpx.AsyncClient, ping_url: str) -> bool:
    try:
        res = await client.get(ping_url)
        return res.status_code < 400
    except httpx.HTTPError as exc:
        logger.warning("Keep-alive ping failed for %s: %s", ping_url, exc)
        return False


async def _keep_alive_loop(base_url: str, interval_seconds: int) -> None:
    ping_url = f"{base_url}/ping"
    async with httpx.AsyncClient(
        timeout=10.0,
        headers={"User-Agent": _USER_AGENT},
        follow_redirects=False,
    ) as client:
        while True:
            await asyncio.sleep(interval_seconds)
            await _ping_once(client, ping_url)


@contextlib.asynccontextmanager
async def _lifespan(_app: FastAPI):
    base_url, interval_seconds = _resolve_keep_alive_config()
    task: asyncio.Task[None] | None = None
    if base_url:
        task = asyncio.create_task(_keep_alive_loop(base_url, interval_seconds))
    try:
        yield
    finally:
        if task is not None:
            task.cancel()
            with contextlib.suppress(asyncio.CancelledError):
                await task


app = FastAPI(
    title="TractionDiff Agent Reach Bridge",
    docs_url=None,
    redoc_url=None,
    lifespan=_lifespan,
)

_HEALTH_LOCK = Lock()
_HEALTH_CACHE: tuple[float, dict[str, Any]] = (0.0, {"ok": False, "channels": {}})
_HEALTH_TTL_SECONDS = 60.0
_CONTROL_CHARS_RE = re.compile(r"[\x00-\x1f\x7f]")
_SUBREDDIT_RE = re.compile(r"^[A-Za-z0-9_]{1,32}$")
_USER_AGENT = "TractionDiffAgentReachBridge/1.0 (+https://tractiondiff.dev)"


def _require_bearer_auth(request: Request) -> None:
    expected = os.getenv("AGENT_REACH_BRIDGE_SECRET", "").strip()
    if not expected:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Bridge secret is not configured",
        )
    header = request.headers.get("authorization", "")
    prefix = "Bearer "
    if not header.startswith(prefix):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Unauthorized")
    provided = header[len(prefix) :].strip()
    if not provided or not hmac.compare_digest(provided.encode("utf-8"), expected.encode("utf-8")):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Unauthorized")


def _sanitize_query(raw: str) -> str:
    cleaned = _CONTROL_CHARS_RE.sub(" ", raw).strip()
    cleaned = re.sub(r"^\s*-+", "", cleaned).strip()
    if not cleaned:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid query")
    return cleaned[:140]


def _validate_public_http_url(raw_url: str) -> str:
    try:
        parsed = urlparse(raw_url.strip())
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid URL") from exc

    if parsed.scheme not in ("http", "https") or not parsed.netloc or parsed.username or parsed.password:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid URL")

    hostname = (parsed.hostname or "").strip().lower()
    if not hostname or hostname in ("localhost",) or hostname.endswith(".local"):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Disallowed host")

    try:
        infos = socket.getaddrinfo(hostname, None, proto=socket.IPPROTO_TCP)
    except OSError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Unresolvable host") from exc

    if not infos:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Unresolvable host")

    for info in infos:
        addr_raw = info[4][0]
        ip = ipaddress.ip_address(addr_raw)
        if (
            ip.is_private
            or ip.is_loopback
            or ip.is_link_local
            or ip.is_multicast
            or ip.is_reserved
            or ip.is_unspecified
        ):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Private IP rejected")

    return parsed.geturl()


def _parse_doctor_output(output: str) -> dict[str, str]:
    channels: dict[str, str] = {}
    for line in output.splitlines():
        stripped = line.strip()
        if not stripped:
            continue
        match = re.match(r"^(?:[✓✗!•\-\*]\s*)?([A-Za-z0-9_ .-]{2,32})\s*[:\-]\s*(.+)$", stripped)
        if match:
            key = match.group(1).strip().lower().replace(" ", "_")
            channels[key] = match.group(2).strip()[:120]
    return channels


class XSearchRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=140)
    limit: int = Field(default=10, ge=1, le=25)


class RedditSearchRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=140)
    subreddits: list[str] = Field(default_factory=list, max_length=8)
    limit: int = Field(default=10, ge=1, le=25)


class UrlRequest(BaseModel):
    url: str = Field(..., min_length=8, max_length=2048)


@app.get("/ping")
def ping() -> dict[str, Any]:
    return {"ok": True, "status": "awake"}


@app.head("/ping")
def ping_head() -> Response:
    return Response(status_code=status.HTTP_200_OK)


@app.get("/health", dependencies=[Depends(_require_bearer_auth)])
def health() -> dict[str, Any]:
    now = time.monotonic()
    with _HEALTH_LOCK:
        cached_at, cached_payload = _HEALTH_CACHE
        if now - cached_at < _HEALTH_TTL_SECONDS:
            return cached_payload

    channels: dict[str, str] = {}
    ok = False
    try:
        proc = subprocess.run(
            ["agent-reach", "doctor"],
            capture_output=True,
            text=True,
            timeout=10,
            shell=False,
            check=False,
        )
        channels = _parse_doctor_output(proc.stdout + "\n" + proc.stderr)
        ok = proc.returncode == 0 or bool(channels)
    except FileNotFoundError:
        channels = {"agent_reach": "cli_not_installed_using_http_fallbacks"}
        ok = True
    except subprocess.TimeoutExpired:
        channels = {"agent_reach": "doctor_timeout"}
        ok = False

    payload = {"ok": ok, "channels": channels}
    with _HEALTH_LOCK:
        globals()["_HEALTH_CACHE"] = (now, payload)
    return payload


@app.post("/scrape/x", dependencies=[Depends(_require_bearer_auth)])
def scrape_x(payload: XSearchRequest) -> dict[str, Any]:
    query = _sanitize_query(payload.query)
    posts: list[dict[str, Any]] = []

    for cmd in (
        ["xreach", "search", query, "--limit", str(payload.limit), "--json"],
        ["agent-reach", "search", "x", query, "--limit", str(payload.limit), "--json"],
    ):
        try:
            proc = subprocess.run(
                cmd,
                capture_output=True,
                text=True,
                timeout=10,
                shell=False,
                check=False,
            )
        except (FileNotFoundError, subprocess.TimeoutExpired):
            continue

        if proc.returncode != 0 or not proc.stdout.strip():
            continue

        try:
            raw = json.loads(proc.stdout)
            items = raw if isinstance(raw, list) else raw.get("posts", raw.get("tweets", raw.get("results", [])))
            if not isinstance(items, list):
                continue
            for item in items[: payload.limit]:
                if not isinstance(item, dict):
                    continue
                url = item.get("url") or item.get("link")
                text = item.get("text") or item.get("snippet") or item.get("content") or ""
                if not isinstance(url, str) or not url.startswith(("http://", "https://")):
                    continue
                posts.append(
                    {
                        "url": url,
                        "title": None,
                        "snippet": str(text)[:700],
                        "author": item.get("author") or item.get("username"),
                        "publishedAt": item.get("publishedAt") or item.get("created_at"),
                    }
                )
            if posts:
                return {"posts": posts}
        except (ValueError, TypeError):
            continue

    return {"posts": posts}


def _fetch_reddit_public_json(query: str, subreddits: list[str], limit: int) -> list[dict[str, Any]]:
    posts: list[dict[str, Any]] = []
    targets = subreddits[:3] if subreddits else [""]
    with httpx.Client(timeout=10.0, headers={"User-Agent": _USER_AGENT}, follow_redirects=False) as client:
        for sub in targets:
            path = f"/r/{sub}/search.json" if sub else "/search.json"
            params = {"q": query, "sort": "new", "t": "week", "limit": str(limit)}
            if sub:
                params["restrict_sr"] = "1"
            try:
                res = client.get(f"https://www.reddit.com{path}", params=params)
                if res.status_code != 200:
                    continue
                children = res.json().get("data", {}).get("children", [])
            except (httpx.HTTPError, ValueError):
                continue

            for child in children:
                data = child.get("data", {}) if isinstance(child, dict) else {}
                permalink = data.get("permalink")
                if not isinstance(permalink, str):
                    continue
                created_utc = data.get("created_utc")
                published = (
                    datetime.fromtimestamp(float(created_utc), tz=timezone.utc).isoformat()
                    if isinstance(created_utc, (int, float))
                    else None
                )
                posts.append(
                    {
                        "url": f"https://www.reddit.com{permalink}",
                        "title": data.get("title"),
                        "snippet": (data.get("selftext") or data.get("title") or "")[:700],
                        "author": data.get("author"),
                        "community": data.get("subreddit"),
                        "publishedAt": published,
                    }
                )
    return posts[:limit]


@app.post("/scrape/reddit", dependencies=[Depends(_require_bearer_auth)])
def scrape_reddit(payload: RedditSearchRequest) -> dict[str, Any]:
    query = _sanitize_query(payload.query)
    subreddits = [s for s in (sub.strip().removeprefix("r/") for sub in payload.subreddits) if _SUBREDDIT_RE.match(s)]

    try:
        cmd = ["rdt-cli", "search", query, "--limit", str(payload.limit), "--json"]
        if subreddits:
            cmd.extend(["--subreddit", ",".join(subreddits)])
        proc = subprocess.run(cmd, capture_output=True, text=True, timeout=10, shell=False, check=False)
        if proc.returncode == 0 and proc.stdout.strip():
            raw = json.loads(proc.stdout)
            items = raw if isinstance(raw, list) else raw.get("posts", raw.get("results", []))
            if isinstance(items, list) and items:
                normalized = []
                for item in items[: payload.limit]:
                    if not isinstance(item, dict) or not isinstance(item.get("url"), str):
                        continue
                    normalized.append(
                        {
                            "url": item["url"],
                            "title": item.get("title"),
                            "snippet": str(item.get("selftext") or item.get("snippet") or item.get("title") or "")[:700],
                            "author": item.get("author"),
                            "community": item.get("subreddit") or item.get("community"),
                            "publishedAt": item.get("publishedAt") or item.get("created_at"),
                        }
                    )
                if normalized:
                    return {"posts": normalized}
    except (FileNotFoundError, subprocess.TimeoutExpired, ValueError, TypeError):
        pass

    return {"posts": _fetch_reddit_public_json(query, subreddits, payload.limit)}


@app.post("/scrape/reddit/thread", dependencies=[Depends(_require_bearer_auth)])
def scrape_reddit_thread(payload: UrlRequest) -> dict[str, Any]:
    safe_url = _validate_public_http_url(payload.url)
    host = (urlparse(safe_url).hostname or "").lower()
    if host not in ("reddit.com", "www.reddit.com", "old.reddit.com"):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Reddit URL required")

    # Append .json to the path only: a query string on the thread URL must survive.
    parsed = urlparse(safe_url)
    json_url = urlunparse(
        (parsed.scheme, parsed.netloc, parsed.path.rstrip("/") + ".json", parsed.params, parsed.query, "")
    )
    with httpx.Client(timeout=10.0, headers={"User-Agent": _USER_AGENT}, follow_redirects=False) as client:
        res = client.get(json_url, params={"limit": "10"})
        if res.status_code != 200:
            raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail="Reddit thread fetch failed")
        try:
            listings = res.json()
            post_data = listings[0]["data"]["children"][0]["data"]
        except (ValueError, IndexError, KeyError, TypeError):
            raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail="Reddit thread response was not usable")
        comments = []
        try:
            for item in listings[1]["data"]["children"][:8]:
                body = item.get("data", {}).get("body")
                if isinstance(body, str) and body.strip():
                    comments.append(body.strip()[:1000])
        except (IndexError, KeyError, TypeError):
            pass
        return {
            "title": str(post_data.get("title") or ""),
            "body": str(post_data.get("selftext") or "")[:12000],
            "topComments": comments,
        }


@app.post("/scrape/web", dependencies=[Depends(_require_bearer_auth)])
def scrape_web(payload: UrlRequest) -> dict[str, str]:
    safe_url = _validate_public_http_url(payload.url)
    reader_url = f"https://r.jina.ai/{quote(safe_url, safe=':/?&=%#')}"
    with httpx.Client(timeout=11.0, headers={"User-Agent": _USER_AGENT, "Accept": "text/plain"}, follow_redirects=False) as client:
        res = client.get(reader_url)
        if res.status_code != 200 or not res.text.strip():
            raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail="Web scrape failed")
        return {"markdown": res.text[:20000]}
