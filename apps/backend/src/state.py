"""Shared mutable state for provider selection and API keys."""

_active_provider: str = "ollama"
_api_keys: dict[str, str] = {}


def get_provider() -> str:
    return _active_provider


def set_provider(provider: str):
    global _active_provider
    _active_provider = provider


def get_api_keys() -> dict[str, str]:
    return _api_keys


def set_api_keys(keys: dict[str, str]):
    global _api_keys
    _api_keys = keys


VALID_PROVIDERS = ["ollama", "hermes", "openclaw", "opencode", "cloud"]
