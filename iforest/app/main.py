from __future__ import annotations
from contextlib import asynccontextmanager
from fastapi import FastAPI
from app.api.routes import build_router
from app.core.config import get_settings
from app.services.risk_service import RiskService

service = RiskService()

@asynccontextmanager
async def lifespan(app: FastAPI):
    service.load_latest()
    if service.version is not None:
        print(f"Modelo cargado desde disco: {service.version}")
    else:
        print("No se encontró modelo previo en disco.")
    yield

def create_app() -> FastAPI:
    get_settings()
    app = FastAPI(title="iForest", version="1.0.0", lifespan=lifespan)
    app.include_router(build_router(service))
    return app

app = create_app()
