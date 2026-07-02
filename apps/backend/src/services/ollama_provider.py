import json
import ollama
from ..config import settings


async def list_models():
    try:
        client = ollama.AsyncClient(host=settings.ollama_host)
        models = await client.list()
        return models.get("models", [])
    except Exception:
        return []


async def stream_chat(message: str, session_id: str, sessions: dict, websocket):
    try:
        client = ollama.AsyncClient(host=settings.ollama_host)
        history = sessions.get(session_id, [])
        messages = [{"role": m["role"], "content": m["content"]} for m in history]

        full = ""
        async for part in await client.chat(model="llama3.2", messages=messages, stream=True):
            chunk = part.get("message", {}).get("content", "")
            full += chunk
            if chunk:
                await websocket.send_text(json.dumps({"type": "text", "content": chunk}))

        sessions[session_id].append({"role": "assistant", "content": full})
        await websocket.send_text("[DONE]")
    except Exception as e:
        sessions[session_id].append({"role": "assistant", "content": f"Error: {e}"})
        for i in range(0, len(str(e)), 3):
            await websocket.send_text(json.dumps({"type": "text", "content": str(e)[i:i+3]}))
        await websocket.send_text("[DONE]")
