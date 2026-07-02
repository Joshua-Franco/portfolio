from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from ..state import get_provider, set_provider, set_api_keys, get_api_keys, VALID_PROVIDERS

router = APIRouter(prefix="/api/settings", tags=["settings"])


class ProviderUpdate(BaseModel):
    provider: str
    api_keys: dict[str, str] = {}


@router.get("/provider")
async def get_current_provider():
    return {"provider": get_provider(), "api_keys": list(get_api_keys().keys())}


@router.post("/provider")
async def update_provider(update: ProviderUpdate):
    if update.provider not in VALID_PROVIDERS:
        raise HTTPException(400, f"Provider must be one of: {', '.join(VALID_PROVIDERS)}")
    set_provider(update.provider)
    set_api_keys(update.api_keys)
    return {"provider": get_provider()}


@router.get("/providers")
async def list_providers():
    return {
        "providers": [
            {"id": "ollama", "name": "Ollama (local)", "needs_key": False},
            {"id": "cloud", "name": "Cloud APIs", "needs_key": True, "key_fields": ["openai", "anthropic"]},
            {"id": "hermes", "name": "Hermes Agent", "needs_key": False},
            {"id": "openclaw", "name": "OpenClaw", "needs_key": False},
            {"id": "opencode", "name": "OpenCode", "needs_key": False},
        ]
    }
