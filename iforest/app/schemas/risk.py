from pydantic import BaseModel, ConfigDict, Field

class RiskRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True)
    contamination: float = Field(default=0.1, ge=0.0, le=0.5, alias="contaminacion")
    threshold: float = Field(default=0.5, ge=0.0, le=1.0, alias="umbral")
    group_id: str | None = Field(default=None, alias="paraleloId")

class TrainResponse(BaseModel):
    model_config = ConfigDict(populate_by_name=True)
    message: str
    model_version: str = Field(alias="modeloVersion")
    total_predictions: int = Field(alias="totalPredicciones")
    total_alerts: int = Field(alias="totalAlertas")
    contamination: float = Field(alias="contaminacion")
    threshold: float = Field(alias="umbral")
    features: list[str] = []

class PredictResponse(BaseModel):
    model_config = ConfigDict(populate_by_name=True)
    message: str
    model_version: str = Field(alias="modeloVersion")
    total_predictions: int = Field(alias="totalPredicciones")
    total_alerts: int = Field(alias="totalAlertas")
    features: list[str] = []

class FeaturesResponse(BaseModel):
    model_config = ConfigDict(populate_by_name=True)
    features: list[str]
    features_meta: dict = Field(alias="featuresMeta")
    model_version: str | None = Field(default=None, alias="modeloVersion")

class HealthResponse(BaseModel):
    model_config = ConfigDict(populate_by_name=True)
    status: str
    model_loaded: bool = Field(alias="modeloCargado")
    version: str | None = None
    metadata: dict = {}

class ValidateRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True)
    threshold: float = Field(default=0.5, ge=0.0, le=1.0, alias="umbral")
    group_id: str | None = Field(default=None, alias="paraleloId")

class ValidateResponse(BaseModel):
    model_config = ConfigDict(populate_by_name=True)
    message: str
    model_version: str = Field(alias="modeloVersion")
    total_samples: int = Field(alias="totalMuestras")
    total_abandoned: int = Field(alias="totalAbandonos")
    total_alerts: int = Field(alias="totalAlertas")
    threshold: float = Field(alias="umbral")
    precision: float = Field(alias="precision")
    recall: float = Field(alias="recall")
    f1_score: float = Field(alias="f1Score")
    confusion_matrix: dict = Field(alias="matrizConfusion")
