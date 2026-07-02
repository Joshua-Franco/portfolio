import httpx
from fastapi import APIRouter

from ..config import settings
from ..services import ollama_provider
from ..state import get_provider, get_api_keys

router = APIRouter(prefix="/api", tags=["models"])

KNOWN_CLOUD_MODELS = [
    # OpenAI
    {"id": "openai/gpt-4o", "name": "GPT-4o", "desc": "OpenAI", "icon": "smart_toy"},
    {"id": "openai/gpt-4o-mini", "name": "GPT-4o Mini", "desc": "OpenAI", "icon": "smart_toy"},
    {"id": "openai/o3-mini", "name": "o3 Mini", "desc": "OpenAI", "icon": "smart_toy"},
    {"id": "openai/o4-mini", "name": "o4 Mini", "desc": "OpenAI", "icon": "smart_toy"},
    # Anthropic
    {"id": "anthropic/claude-sonnet-4", "name": "Claude Sonnet 4", "desc": "Anthropic", "icon": "smart_toy"},
    {"id": "anthropic/claude-sonnet-4-20250514", "name": "Claude Sonnet 4 (2025-05-14)", "desc": "Anthropic", "icon": "smart_toy"},
    {"id": "anthropic/claude-haiku-3-5", "name": "Claude Haiku 3.5", "desc": "Anthropic", "icon": "smart_toy"},
    # Google
    {"id": "google/gemini-2.5-pro", "name": "Gemini 2.5 Pro", "desc": "Google", "icon": "smart_toy"},
    {"id": "google/gemini-2.5-flash", "name": "Gemini 2.5 Flash", "desc": "Google", "icon": "smart_toy"},
    {"id": "google/gemini-2.0-flash", "name": "Gemini 2.0 Flash", "desc": "Google", "icon": "smart_toy"},
    # DeepSeek
    {"id": "deepseek/deepseek-chat", "name": "DeepSeek V3", "desc": "DeepSeek", "icon": "smart_toy"},
    {"id": "deepseek/deepseek-reasoner", "name": "DeepSeek R1", "desc": "DeepSeek", "icon": "smart_toy"},
    # xAI
    {"id": "xai/grok-3", "name": "Grok 3", "desc": "xAI", "icon": "smart_toy"},
    {"id": "xai/grok-3-mini", "name": "Grok 3 Mini", "desc": "xAI", "icon": "smart_toy"},
    # Mistral
    {"id": "mistral/mistral-large", "name": "Mistral Large", "desc": "Mistral", "icon": "smart_toy"},
    {"id": "mistral/mistral-small", "name": "Mistral Small", "desc": "Mistral", "icon": "smart_toy"},
    # OpenRouter (meta-provider, models fetched dynamically)
    {"id": "openrouter/auto", "name": "OpenRouter Auto", "desc": "OpenRouter (best model)", "icon": "smart_toy"},
    # Groq
    {"id": "groq/llama-4-scout", "name": "Llama 4 Scout (Groq)", "desc": "Groq", "icon": "smart_toy"},
    {"id": "groq/llama-4-maverick", "name": "Llama 4 Maverick (Groq)", "desc": "Groq", "icon": "smart_toy"},
    # Together
    {"id": "together/llama-4-scout", "name": "Llama 4 Scout (Together)", "desc": "Together AI", "icon": "smart_toy"},
]


@router.get("/models")
async def list_models():
    provider = get_provider()
    models = []

    if provider == "ollama":
        try:
            ollama_models = await ollama_provider.list_models()
            models = [
                {"id": f"ollama/{m.get('name', m.get('model', 'unknown'))}", "name": m.get("name", m.get("model", "unknown")), "desc": "Local (Ollama)", "icon": "smart_toy"}
                for m in ollama_models
            ]
        except Exception:
            models = []

    if not models:
        models = list(KNOWN_CLOUD_MODELS)

    return models
