import numpy as np
from sklearn.metrics import confusion_matrix, f1_score, precision_score, recall_score

def evaluate(actual: np.ndarray, predicted: np.ndarray) -> dict:
    actual = np.asarray(actual).astype(int)
    predicted = np.asarray(predicted).astype(int)
    if len(np.unique(actual)) < 2:
        raise ValueError("La etiqueta real debe contener ambas clases (0 y 1) para la evaluación")
    tn, fp, fn, tp = confusion_matrix(actual, predicted).ravel()
    return {
        "matrizConfusion": {
            "tn": int(tn),
            "fp": int(fp),
            "fn": int(fn),
            "tp": int(tp),
        },
        "precision": float(round(precision_score(actual, predicted, zero_division=0), 4)),
        "recall": float(round(recall_score(actual, predicted, zero_division=0), 4)),
        "f1Score": float(round(f1_score(actual, predicted, zero_division=0), 4)),
    }
