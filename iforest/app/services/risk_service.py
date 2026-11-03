from __future__ import annotations
import threading
import time
from dataclasses import dataclass
from datetime import datetime, timezone
import numpy as np
import pandas as pd
from app.core.messaging import build_payload, publish
from app.core.store import save, load_latest
from app.models.forest import FEATURE_COLUMNS, build_matrix, train_model, predict_risk
from app.models.validation import evaluate
from app.repositories.features import fetch_features
from app.repositories.labels import LABEL_COLUMN, fetch_labeled
from app.repositories.model_repository import save_record

@dataclass
class RunResult:
    version: str
    predictions: list[dict]
    alert_count: int
    contamination: float
    threshold: float

@dataclass
class ValidationResult:
    version: str
    total_samples: int
    total_abandoned: int
    total_alerts: int
    threshold: float
    precision: float
    recall: float
    f1_score: float
    confusion_matrix: dict

class RiskService:
    def __init__(self) -> None:
        self.model = None
        self.scaler = None
        self.version: str | None = None
        self.metadata: dict = {}
        self.lock = threading.Lock()

    def load_latest(self) -> None:
        data = load_latest()
        if data is not None:
            self.model = data["model"]
            self.scaler = data["scaler"]
            self.version = data["version"]
            self.metadata = {"cargado_desde": "disco"}

    def build_version(self) -> str:
        return datetime.now(timezone.utc).strftime("v%Y%m%d_%H%M%S")

    def to_predictions(
        self,
        frame: pd.DataFrame,
        scores,
        risks,
        alerts,
        reasons,
    ) -> list[dict]:
        output: list[dict] = []
        for index, (_, row) in enumerate(frame.iterrows()):
            variables = {
                column: float(row[column]) if pd.notna(row[column]) else None
                for column in FEATURE_COLUMNS
            }
            output.append(
                {
                    "estudianteId": str(row["student_id"]),
                    "cursoId": str(row["course_id"]),
                    "paraleloId": str(row["group_id"]),
                    "puntaje": float(scores[index]),
                    "riesgo01": float(risks[index]),
                    "alerta": bool(alerts[index]),
                    "razones": reasons[index],
                    "variables": variables,
                }
            )
        return output

    def ensure_model(self, matrix: pd.DataFrame, contamination: float) -> None:
        with self.lock:
            if self.model is None:
                model, scaler = train_model(matrix, contamination)
                version = self.build_version()
                self.model = model
                self.scaler = scaler
                self.version = version
                self.metadata = {
                    "contaminacion": contamination,
                    "umbral": 0.5,
                    "total_estudiantes": int(matrix.shape[0]),
                    "features": FEATURE_COLUMNS,
                }

    def train(
        self,
        contamination: float,
        threshold: float,
        group_id: str | None = None,
    ) -> RunResult:
        started_at = time.perf_counter()
        frame = fetch_features(group_id)
        if frame.empty:
            raise ValueError("No hay datos para entrenar.")
        matrix = build_matrix(frame)
        model, scaler = train_model(matrix, contamination)
        scores, risks, alerts, reasons = predict_risk(model, scaler, matrix, threshold)
        version = self.build_version()
        with self.lock:
            self.model = model
            self.scaler = scaler
            self.version = version
            self.metadata = {
                "contaminacion": contamination,
                "umbral": threshold,
                "total_estudiantes": int(matrix.shape[0]),
                "total_alertas": int(alerts.sum()),
                "features": FEATURE_COLUMNS,
            }
        save(model, scaler, version)
        try:
            save_record(version, contamination, threshold, FEATURE_COLUMNS)
        except Exception as exc:
            print(f"[iforest] no se pudo registrar modelo en BD (ORM): {exc}")
        predictions = self.to_predictions(frame, scores, risks, alerts, reasons)
        duration_seconds = time.perf_counter() - started_at
        publish(
            build_payload(
                version, contamination, threshold, predictions, duration_seconds
            )
        )
        return RunResult(
            version=version,
            predictions=predictions,
            alert_count=int(alerts.sum()),
            contamination=contamination,
            threshold=threshold,
        )

    def predict(
        self,
        contamination: float,
        threshold: float,
        group_id: str | None = None,
    ) -> RunResult:
        started_at = time.perf_counter()
        frame = fetch_features(group_id)
        if frame.empty:
            raise ValueError("No hay datos para predecir.")
        matrix = build_matrix(frame)
        if group_id is not None:
            model, scaler = train_model(matrix, contamination)
            version = self.build_version()
        else:
            with self.lock:
                if self.model is None:
                    model, scaler = train_model(matrix, contamination)
                    version = self.build_version()
                    self.model = model
                    self.scaler = scaler
                    self.version = version
                    self.metadata = {
                        "contaminacion": contamination,
                        "umbral": threshold,
                        "total_estudiantes": int(matrix.shape[0]),
                        "features": FEATURE_COLUMNS,
                    }
                else:
                    model = self.model
                    scaler = self.scaler
                    version = self.version
        scores, risks, alerts, reasons = predict_risk(model, scaler, matrix, threshold)
        predictions = self.to_predictions(frame, scores, risks, alerts, reasons)
        duration_seconds = time.perf_counter() - started_at
        publish(
            build_payload(
                version, contamination, threshold, predictions, duration_seconds
            )
        )
        return RunResult(
            version=version,
            predictions=predictions,
            alert_count=int(alerts.sum()),
            contamination=contamination,
            threshold=threshold,
        )

    def validate(
        self,
        threshold: float,
        group_id: str | None = None,
    ) -> ValidationResult:
        frame = fetch_labeled(group_id)
        if frame.empty:
            raise ValueError("No hay datos para validar.")
        matrix = build_matrix(frame)
        self.ensure_model(matrix, contamination=0.1)
        with self.lock:
            model = self.model
            scaler = self.scaler
            version = self.version
        scores, risks, alerts, _ = predict_risk(model, scaler, matrix, threshold)
        actual: np.ndarray = frame[LABEL_COLUMN].to_numpy().astype(int)
        predicted: np.ndarray = alerts.astype(int)
        metrics = evaluate(actual, predicted)
        return ValidationResult(
            version=version,
            total_samples=int(frame.shape[0]),
            total_abandoned=int(actual.sum()),
            total_alerts=int(predicted.sum()),
            threshold=threshold,
            precision=metrics["precision"],
            recall=metrics["recall"],
            f1_score=metrics["f1Score"],
            confusion_matrix=metrics["matrizConfusion"],
        )
