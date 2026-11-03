import numpy as np
import pandas as pd
import shap
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler

FEATURE_COLUMNS: list[str] = [
    "promedio_notas",
    "tendencia_notas",
    "notas_bajas_pct",
    "desviacion_notas",
    "actividades_entregadas_pct",
    "asistencia_pct",
    "tardanza_pct",
    "ausencias_totales",
    "inasistencias_ultimas_2_semanas",
    "materias_cursadas",
    "turno",
    "tipo_pago",
    "modalidad",
    "materias_perdidas",
]

def build_matrix(frame: pd.DataFrame) -> pd.DataFrame:
    subset: pd.DataFrame = frame[FEATURE_COLUMNS].copy()
    for column in FEATURE_COLUMNS:
        median: float = subset[column].median()
        subset[column] = subset[column].fillna(median)
    return subset

def train_model(
    matrix: pd.DataFrame, contamination: float = 0.1
) -> tuple[IsolationForest, StandardScaler]:
    scaler: StandardScaler = StandardScaler()
    scaled: np.ndarray = scaler.fit_transform(matrix)
    model: IsolationForest = IsolationForest(
        contamination=contamination,
        random_state=42,
        n_estimators=100,
    )
    model.fit(scaled)
    return model, scaler

def explain(
    model: IsolationForest,
    scaled: np.ndarray,
) -> list[list[dict[str, float | str]]]:
    explainer: shap.TreeExplainer = shap.TreeExplainer(model)
    values: np.ndarray = explainer.shap_values(scaled)
    if values.ndim == 3:
        values = values[:, :, 0]
    output: list[list[dict[str, float | str]]] = []
    for i in range(scaled.shape[0]):
        absolute: np.ndarray = np.abs(values[i])
        ordered: list[int] = np.argsort(absolute)[::-1].tolist()
        output.append(
            [
                {
                    "feature": FEATURE_COLUMNS[index],
                    "contribucion": float(values[i][index]),
                }
                for index in ordered
            ]
        )
    return output

def predict_risk(
    model: IsolationForest,
    scaler: StandardScaler,
    matrix: pd.DataFrame,
    threshold: float = 0.5,
) -> tuple[np.ndarray, np.ndarray, np.ndarray, list[list[dict]]]:
    scaled: np.ndarray = scaler.transform(matrix)
    scores: np.ndarray = model.decision_function(scaled)
    low: float = float(scores.min())
    high: float = float(scores.max())
    span: float = high - low
    if span < 1e-12:
        risk: np.ndarray = np.full_like(scores, 0.5)
    else:
        risk = 1.0 - (scores - low) / span
    alerts: np.ndarray = risk >= threshold
    reasons: list[list[dict]] = explain(model, scaled)
    return scores, risk, alerts, reasons
