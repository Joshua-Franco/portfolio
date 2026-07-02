import json
import httpx


PROVIDER_CONFIGS = {
    "openai": {
        "url": "https://api.openai.com/v1/chat/completions",
        "model": "gpt-4o",
        "auth": "Bearer",
        "header": "Authorization",
        "format": "openai-stream",
    },
    "anthropic": {
        "url": "https://api.anthropic.com/v1/messages",
        "model": "claude-sonnet-4-20250514",
        "auth": None,
        "header": "x-api-key",
        "anthropic-version": "2023-06-01",
        "format": "anthropic-stream",
    },
    "google": {
        "url": "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:streamGenerateContent",
        "model": "gemini-2.5-flash",
        "auth": "query",
        "param": "key",
        "format": "google-stream",
    },
    "deepseek": {
        "url": "https://api.deepseek.com/v1/chat/completions",
        "model": "deepseek-chat",
        "auth": "Bearer",
        "header": "Authorization",
        "format": "openai-stream",
    },
    "xai": {
        "url": "https://api.x.ai/v1/chat/completions",
        "model": "grok-3",
        "auth": "Bearer",
        "header": "Authorization",
        "format": "openai-stream",
    },
    "openrouter": {
        "url": "https://openrouter.ai/api/v1/chat/completions",
        "model": "auto",
        "auth": "Bearer",
        "header": "Authorization",
        "format": "openai-stream",
    },
    "mistral": {
        "url": "https://api.mistral.ai/v1/chat/completions",
        "model": "mistral-large-latest",
        "auth": "Bearer",
        "header": "Authorization",
        "format": "openai-stream",
    },
    "groq": {
        "url": "https://api.groq.com/openai/v1/chat/completions",
        "model": "llama-4-scout-17b-16e-instruct",
        "auth": "Bearer",
        "header": "Authorization",
        "format": "openai-stream",
    },
    "together": {
        "url": "https://api.together.xyz/v1/chat/completions",
        "model": "meta-llama/Llama-4-Scout-17B-16E-Instruct",
        "auth": "Bearer",
        "header": "Authorization",
        "format": "openai-stream",
    },
}


def _model_from_key(key_id: str) -> str:
    return PROVIDER_CONFIGS.get(key_id, {}).get("model", "gpt-4o")


async def stream_chat(message: str, api_keys: dict, sessions: dict, websocket):
    session_id = list(sessions.keys())[-1] if sessions else ""

    sent = False
    for key_id, config in PROVIDER_CONFIGS.items():
        api_key = api_keys.get(key_id, "")
        if not api_key:
            continue
        sent = True
        if config["format"] == "openai-stream":
            await _stream_openai_compat(message, api_key, key_id, config, session_id, sessions, websocket)
        elif config["format"] == "anthropic-stream":
            await _stream_anthropic(message, api_key, config, session_id, sessions, websocket)
        elif config["format"] == "google-stream":
            await _stream_google(message, api_key, config, session_id, sessions, websocket)
        break

    if not sent:
        sessions[session_id].append({"role": "assistant", "content": "No API keys configured for any cloud provider."})
        await websocket.send_text(json.dumps({"type": "text", "content": "No API keys configured."}))
        await websocket.send_text("[DONE]")


async def _stream_openai_compat(message: str, api_key: str, key_id: str, config: dict, session_id: str, sessions: dict, websocket):
    try:
        headers = {
            "Content-Type": "application/json",
        }
        if config["auth"] == "Bearer":
            headers[config["header"]] = f"Bearer {api_key}"
        elif config["auth"] == "query":
            url = f"{config['url']}?{config['param']}={api_key}"
        else:
            headers[config["header"]] = api_key

        url = config["url"]
        if config["auth"] == "query":
            url = f"{config['url']}?{config['param']}={api_key}"

        body = {
            "model": config["model"],
            "messages": [{"role": "user", "content": message}],
            "stream": True,
            "max_tokens": 8192,
        }

        async with httpx.AsyncClient(timeout=120) as client:
            async with client.stream("POST", url, headers=headers, json=body) as resp:
                full = ""
                async for line in resp.aiter_lines():
                    if line.startswith("data: "):
                        chunk = line[6:]
                        if chunk == "[DONE]":
                            break
                        try:
                            delta = json.loads(chunk)["choices"][0].get("delta", {}).get("content", "")
                            full += delta
                            if delta:
                                await websocket.send_text(json.dumps({"type": "text", "content": delta}))
                        except (json.JSONDecodeError, KeyError, IndexError):
                            pass
                sessions[session_id].append({"role": "assistant", "content": full})
        await websocket.send_text("[DONE]")
    except Exception as e:
        await _stream_error(e, session_id, sessions, websocket)


async def _stream_anthropic(message: str, api_key: str, config: dict, session_id: str, sessions: dict, websocket):
    try:
        headers = {
            "x-api-key": api_key,
            "anthropic-version": config.get("anthropic-version", "2023-06-01"),
            "Content-Type": "application/json",
        }
        body = {
            "model": config["model"],
            "max_tokens": 8192,
            "messages": [{"role": "user", "content": message}],
            "stream": True,
        }
        async with httpx.AsyncClient(timeout=120) as client:
            async with client.stream("POST", config["url"], headers=headers, json=body) as resp:
                full = ""
                async for line in resp.aiter_lines():
                    if line.startswith("data: "):
                        try:
                            data = json.loads(line[6:])
                            if data.get("type") == "content_block_delta":
                                delta = data.get("delta", {}).get("text", "")
                                full += delta
                                if delta:
                                    await websocket.send_text(json.dumps({"type": "text", "content": delta}))
                        except json.JSONDecodeError:
                            pass
                sessions[session_id].append({"role": "assistant", "content": full})
        await websocket.send_text("[DONE]")
    except Exception as e:
        await _stream_error(e, session_id, sessions, websocket)


async def _stream_google(message: str, api_key: str, config: dict, session_id: str, sessions: dict, websocket):
    try:
        url = f"{config['url']}?key={api_key}&alt=sse"
        body = {
            "contents": [{"parts": [{"text": message}]}],
        }
        async with httpx.AsyncClient(timeout=120) as client:
            async with client.stream("POST", url, json=body) as resp:
                full = ""
                async for line in resp.aiter_lines():
                    if line.startswith("data: "):
                        try:
                            data = json.loads(line[6:])
                            candidates = data.get("candidates", [])
                            if candidates:
                                text = candidates[0].get("content", {}).get("parts", [{}])[0].get("text", "")
                                full += text
                                if text:
                                    await websocket.send_text(json.dumps({"type": "text", "content": text}))
                        except json.JSONDecodeError:
                            pass
                sessions[session_id].append({"role": "assistant", "content": full})
        await websocket.send_text("[DONE]")
    except Exception as e:
        await _stream_error(e, session_id, sessions, websocket)


async def _stream_error(e: Exception, session_id: str, sessions: dict, websocket):
    msg = str(e)
    sessions[session_id].append({"role": "assistant", "content": f"Error: {msg}"})
    for i in range(0, len(msg), 3):
        await websocket.send_text(json.dumps({"type": "text", "content": msg[i:i+3]}))
    await websocket.send_text("[DONE]")
