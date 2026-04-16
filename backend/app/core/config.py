from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "DFM Power Bid Intelligence System"
    app_env: str = "development"
    app_host: str = "127.0.0.1"
    app_port: int = 8000
    
    sam_api_key: str = ""
    
    mongodb_url: str = ""
    mongodb_db_name: str = "dfm_power_bid_db"

    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    semantic_model: str = "sentence-transformers/all-MiniLM-L6-v2"
    match_threshold: float = 0.60

    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore"
    )


settings = Settings()
