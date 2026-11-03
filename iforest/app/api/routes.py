from __future__ import annotations
import asyncio
from fastapi import APIRouter, HTTPException
from starlette import status
from app.models.forest import FEATURE_COLUMNS
from app.repositories.features import FEATURE_META
from app.schemas.risk import (
    FeaturesResponse,
    HealthResponse,
    PredictResponse,
    RiskRequest,
    TrainResponse,
    ValidateRequest,
    ValidateResponse,
)
from app.services.risk_service import RiskService

def build_router(service: RiskService) -> APIRouter:
    router = APIRouter()

    @router.post("/train", response_model=TrainResponse)
    async def train(request: RiskRequest) -> TrainResponse:
        try:
            result = await asyncio.to_thread(
                service.train, request.contamination, request.threshold, request.group_id
            )
        except ValueError as exc:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))
        except Exception as exc:
            raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=f"Error en el pipeline: {exc}")
        return TrainResponse(
            message="Modelo entrenado y predicciones publicadas",
            model_version=result.version,
            total_predictions=len(result.predictions),
            total_alerts=result.alert_count,
            contamination=result.contamination,
            threshold=result.threshold,
            features=FEATURE_COLUMNS,
        )

    @router.post("/predict", response_model=PredictResponse)
    async def predict(request: RiskRequest) -> PredictResponse:
        try:
            result = await asyncio.to_thread(
                service.predict,
                request.contamination,
                request.threshold,
                request.group_id,
            )
        except ValueError as exc:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))
        except Exception as exc:
            raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=f"Error en el pipeline: {exc}")
        return PredictResponse(
            message="Predicciones publicadas",
            model_version=result.version,
            total_predictions=len(result.predictions),
            total_alerts=result.alert_count,
            features=FEATURE_COLUMNS,
        )

    @router.post("/validate", response_model=ValidateResponse)
    async def validate(request: ValidateRequest) -> ValidateResponse:
        try:
            result = await asyncio.to_thread(
                service.validate, request.threshold, request.group_id
            )
        except ValueError as exc:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))
        except Exception as exc:
            raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=f"Error en el pipeline: {exc}")
        return ValidateResponse(
            message="Validación completada",
            model_version=result.version,
            total_samples=result.total_samples,
            total_abandoned=result.total_abandoned,
            total_alerts=result.total_alerts,
            threshold=result.threshold,
            precision=result.precision,
            recall=result.recall,
            f1_score=result.f1_score,
            confusion_matrix=result.confusion_matrix,
        )

    @router.get("/features", response_model=FeaturesResponse)
    async def get_features() -> FeaturesResponse:
        return FeaturesResponse(
            features=list(FEATURE_META.keys()),
            features_meta=FEATURE_META,
            model_version=service.version,
        )

    @router.get("/health", response_model=HealthResponse)
    async def get_health() -> HealthResponse:
        return HealthResponse(
            status="ok",
            model_loaded=service.model is not None,
            version=service.version,
            metadata=service.metadata,
        )

    return router
