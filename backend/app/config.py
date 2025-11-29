from functools import lru_cache
from pydantic_settings import BaseSettings
from pydantic import Field


class Settings(BaseSettings):
    # Core
    environment: str = Field("development", alias="ENVIRONMENT")
    debug: bool = Field(True, alias="DEBUG")

    # Database
    database_url: str = Field(
        "postgresql+psycopg2://postgres:postgres@localhost:5432/contract_copilot",
        alias="DATABASE_URL",
    )

    # Redis (cache + queues)
    redis_url: str = Field("redis://localhost:6379/0", alias="REDIS_URL")

    # Storage
    s3_endpoint_url: str | None = Field(None, alias="S3_ENDPOINT_URL")
    s3_bucket_name: str = Field("contract-copilot-documents", alias="S3_BUCKET_NAME")
    s3_access_key_id: str | None = Field(None, alias="S3_ACCESS_KEY_ID")
    s3_secret_access_key: str | None = Field(None, alias="S3_SECRET_ACCESS_KEY")

    # LLM
    openai_api_key: str | None = Field(None, alias="OPENAI_API_KEY")
    anthropic_api_key: str | None = Field(None, alias="ANTHROPIC_API_KEY")

    class Config:
        env_file = ".env"
        case_sensitive = False


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()  # type: ignore[call-arg]



