import numpy as np

from app.models.validation import evaluate


def test_evaluate_balanced_case():
    actual = np.array([0, 0, 1, 1])
    predicted = np.array([0, 1, 1, 0])
    result = evaluate(actual, predicted)
    assert result["matrizConfusion"] == {"tn": 1, "fp": 1, "fn": 1, "tp": 1}
    assert result["precision"] == 0.5
    assert result["recall"] == 0.5
    assert result["f1Score"] == 0.5


def test_evaluate_single_class_raises_spanish_error():
    actual = np.array([0, 0, 0])
    predicted = np.array([0, 0, 0])
    try:
        evaluate(actual, predicted)
        raise AssertionError("No se lanzó ValueError")
    except ValueError as exc:
        assert "ambas clases" in str(exc)
