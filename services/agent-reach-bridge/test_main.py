import asyncio
import os
import unittest
from unittest.mock import AsyncMock, patch

import httpx
from fastapi.testclient import TestClient

import main


class AgentReachBridgeKeepAliveTests(unittest.TestCase):
    def test_ping_is_public_and_awake(self) -> None:
        with TestClient(main.app) as client:
            res = client.get("/ping")
            self.assertEqual(res.status_code, 200)
            self.assertEqual(res.json(), {"ok": True, "status": "awake"})

            head_res = client.head("/ping")
            self.assertEqual(head_res.status_code, 200)

    def test_health_still_requires_bearer_auth(self) -> None:
        with patch.dict(os.environ, {"AGENT_REACH_BRIDGE_SECRET": "test-secret-123"}):
            with TestClient(main.app) as client:
                unauth = client.get("/health")
                self.assertEqual(unauth.status_code, 401)

    def test_resolve_keep_alive_config_uses_render_url_and_clamps_interval(self) -> None:
        with patch.dict(
            os.environ,
            {
                "RENDER_EXTERNAL_URL": "https://bridge.onrender.com/",
                "KEEP_ALIVE_INTERVAL_SECONDS": "1200",
                "KEEP_ALIVE_ENABLED": "true",
            },
            clear=False,
        ):
            os.environ.pop("KEEP_ALIVE_URL", None)
            url, interval = main._resolve_keep_alive_config()
            self.assertEqual(url, "https://bridge.onrender.com")
            self.assertEqual(interval, 840)

        with patch.dict(
            os.environ,
            {
                "RENDER_EXTERNAL_URL": "https://bridge.onrender.com",
                "KEEP_ALIVE_ENABLED": "false",
            },
            clear=False,
        ):
            url, _ = main._resolve_keep_alive_config()
            self.assertIsNone(url)

    def test_ping_once_returns_false_on_http_error(self) -> None:
        client = AsyncMock(spec=httpx.AsyncClient)
        client.get.side_effect = httpx.ConnectError("connection dropped")
        ok = asyncio.run(main._ping_once(client, "https://bridge.onrender.com/ping"))
        self.assertFalse(ok)


if __name__ == "__main__":
    unittest.main()
