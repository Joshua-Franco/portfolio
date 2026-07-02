import os
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    host: str = "0.0.0.0"
    port: int = 8000

    ollama_host: str = "http://localhost:11434"
    hermes_host: str = "http://localhost:9119"
    openclaw_host: str = "http://localhost:18789"

    model_config = {"env_prefix": "", "env_file": ".env"}


settings = Settings()
