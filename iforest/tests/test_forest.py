import numpy as np
import pandas as pd

from app.models.forest import FEATURE_COLUMNS, build_matrix, predict_risk, train_model


def make_frame(rows: int = 20) -> pd.DataFrame:
    data: dict[str, list[float]] = {}
    for index, column in enumerate(FEATURE_COLUMNS):
        data[column] = [float(50 + index + (i % 5)) for i in range(rows)]
    data["student_id"] = [f"student-{i}" for i in range(rows)]
    data["group_id"] = ["group-1" for _ in range(rows)]
    data["course_id"] = ["course-1" for _ in range(rows)]
    return pd.DataFrame(data)


def test_build_matrix_fills_missing():
    frame = make_frame()
    frame.loc[0, "promedio_notas"] = np.nan
    matrix = build_matrix(frame)
    assert list(matrix.columns) == FEATURE_COLUMNS
    assert not matrix.isna().any().any()


def test_train_and_predict_shapes():
    frame = make_frame(rows=30)
    matrix = build_matrix(frame)
    model, scaler = train_model(matrix, contamination=0.1)
    scores, risks, alerts, reasons = predict_risk(model, scaler, matrix, threshold=0.5)
    assert len(scores) == 30
    assert len(risks) == 30
    assert len(alerts) == 30
    assert len(reasons) == 30
    assert bool(((risks >= 0.0) & (risks <= 1.0)).all())
    assert len(reasons[0]) == len(FEATURE_COLUMNS)
