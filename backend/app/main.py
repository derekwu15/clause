from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import get_settings
from .routes import documents


def create_app() -> FastAPI:
    settings = get_settings()

    app = FastAPI(
        title="Student Contract & Offer Copilot API",
        version="0.1.0",
        debug=settings.debug,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["http://localhost:3000", "*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.get("/healthz", tags=["system"])
    async def health_check():
        return {"status": "ok"}

    app.include_router(documents.router)

    return app


app = create_app()


