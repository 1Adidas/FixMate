"""
AI Service Configuration
Loads settings from .env file
"""
import os
from pathlib import Path
from dotenv import load_dotenv

# Load AI environment files from the AI directory. `.env.local` overrides `.env`
# so local credentials are not silently ignored by the service process.
env_path = Path(__file__).parent.parent / ".env"
load_dotenv(env_path)
local_env_path = Path(__file__).parent.parent / ".env.local"
load_dotenv(local_env_path, override=True)

class Settings:
    # Database
    DB_HOST: str = os.getenv("DB_HOST", "localhost")
    DB_PORT: int = int(os.getenv("DB_PORT", "3306"))
    DB_USER: str = os.getenv("DB_USER", "root")
    DB_PASS: str = os.getenv("DB_PASS", "")
    DB_NAME: str = os.getenv("DB_NAME", "repair_system_db")

    # AI Service
    AI_PORT: int = int(os.getenv("AI_PORT", "8000"))
    AI_HOST: str = os.getenv("AI_HOST", "0.0.0.0")

    # Ollama LLM (Local fallback)
    OLLAMA_BASE_URL: str = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
    OLLAMA_MODEL: str = os.getenv("OLLAMA_MODEL", "qwen2.5:1.5b")

    # Gemini LLM via LangChain (Multi-key round-robin rotation)
    GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-2.5-flash").strip()
    GEMINI_API_KEYS: list = [
        k.strip()
        for k in (
            os.getenv("GEMINI_API_KEYS", "")
            or os.getenv("GEMINI_API_KEY", "")
        ).split(",")
        if k.strip()
    ]

    # ChromaDB Vector Store
    CHROMA_PERSIST_DIR: str = str(Path(__file__).resolve().parent.parent / "data" / "chroma_db")


    # BE API
    BE_API_URL: str = os.getenv("BE_API_URL", "http://localhost:5000/api")

    # Internal shared secret for Admin Knowledge / LLM management endpoints
    AI_INTERNAL_API_KEY: str = os.getenv("AI_INTERNAL_API_KEY", "").strip()

    # CORS (never include wildcard '*' when allow_credentials=True)
    CORS_ORIGINS: list = [
        o.strip()
        for o in os.getenv(
            "CORS_ORIGINS",
            "http://localhost:3000,http://localhost:5173,http://localhost:5000"
        ).split(",")
        if o.strip() and o.strip() != "*"
    ]

settings = Settings()
