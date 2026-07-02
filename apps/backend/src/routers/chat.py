import json
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
import httpx

from ..config import settings
from ..state import get_provider, get_api_keys
from ..services import ollama_provider, cloud_provider

router = APIRouter(prefix="/api", tags=["chat"])

sessions: dict[str, list[dict]] = {}


@router.get("/chat/{session_id}")
async def get_chat_history(session_id: str):
    return sessions.get(session_id, [])


@router.websocket("/ws/chat")
async def chat_websocket(websocket: WebSocket):
    await websocket.accept()

    try:
        data = await websocket.receive_text()
        msg = json.loads(data)
        user_message = msg.get("message", "")
        session_id = msg.get("session_id", "")
        provider = msg.get("provider", get_provider())
        keys = msg.get("api_keys", get_api_keys())

        if session_id not in sessions:
            sessions[session_id] = []
        sessions[session_id].append({"role": "user", "content": user_message})

        provider_map = {
            "ollama": lambda: ollama_provider.stream_chat(user_message, session_id, sessions, websocket),
            "cloud": lambda: cloud_provider.stream_chat(user_message, keys, sessions, websocket),
            "hermes": lambda: _proxy_provider(settings.hermes_host, user_message, session_id, keys, sessions, websocket),
            "openclaw": lambda: _proxy_provider(settings.openclaw_host, user_message, session_id, keys, sessions, websocket),
            "opencode": lambda: _proxy_provider("http://localhost:3000", user_message, session_id, keys, sessions, websocket),
        }

        handler = provider_map.get(provider)
        if handler:
            await handler()
        else:
            await _stream_error(f"Unknown provider: {provider}", websocket)

        while True:
            keepalive = await websocket.receive_text()
            if json.loads(keepalive).get("type") == "ping":
                await websocket.send_text(json.dumps({"type": "pong"}))

    except WebSocketDisconnect:
        pass
    except Exception as e:
        try:
            await _stream_error(str(e), websocket)
        except RuntimeError:
            pass


async def _proxy_provider(host: str, message: str, session_id: str, keys: dict, sessions: dict, websocket: WebSocket):
    try:
        async with httpx.AsyncClient(timeout=60) as client:
            resp = await client.post(
                f"{host}/api/chat",
                json={"message": message, "session_id": session_id, "api_keys": keys},
                timeout=60,
            )
            content = resp.json().get("response", resp.text)
            sessions[session_id].append({"role": "assistant", "content": content})
            for chunk in _chunk_text(content):
                await websocket.send_text(json.dumps({"type": "text", "content": chunk}))
        await websocket.send_text("[DONE]")
    except Exception as e:
        sessions[session_id].append({"role": "assistant", "content": f"Error: {e}"})
        await _stream_error(f"Could not connect to {host}", websocket)


def _chunk_text(text: str, size: int = 5):
    for i in range(0, len(text), size):
        yield text[i:i + size]


async def _stream_error(message: str, websocket: WebSocket):
    for i in range(0, len(message), 3):
        await websocket.send_text(json.dumps({"type": "text", "content": message[i:i + 3]}))
    await websocket.send_text("[DONE]")
