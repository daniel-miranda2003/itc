from app.schemas.risk import HealthResponse, RiskRequest, TrainResponse


def test_risk_request_accepts_spanish_aliases():
    request = RiskRequest.model_validate(
        {"contaminacion": 0.15, "umbral": 0.6, "paraleloId": "group-1"}
    )
    assert request.contamination == 0.15
    assert request.threshold == 0.6
    assert request.group_id == "group-1"


def test_train_response_serializes_spanish_keys():
    response = TrainResponse(
        message="Modelo entrenado y predicciones publicadas",
        model_version="v20260101_000000",
        total_predictions=10,
        total_alerts=2,
        contamination=0.1,
        threshold=0.5,
        features=["promedio_notas"],
    )
    payload = response.model_dump(by_alias=True)
    assert payload["modeloVersion"] == "v20260101_000000"
    assert payload["totalPredicciones"] == 10
    assert payload["totalAlertas"] == 2
    assert payload["contaminacion"] == 0.1
    assert payload["umbral"] == 0.5


def test_health_response_serializes_spanish_keys():
    response = HealthResponse(
        status="ok", model_loaded=True, version="v1", metadata={}
    )
    payload = response.model_dump(by_alias=True)
    assert payload["modeloCargado"] is True
