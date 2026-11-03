from __future__ import annotations
import os
import joblib
from app.core.config import get_settings

def path_for(version: str) -> str:
    settings = get_settings()
    return os.path.join(settings.model_dir, f"iforest_{version}.joblib")

def save(model, scaler, version: str) -> str:
    settings = get_settings()
    os.makedirs(settings.model_dir, exist_ok=True)
    path = path_for(version)
    joblib.dump({"model": model, "scaler": scaler, "version": version}, path)
    return path

def load_latest() -> dict | None:
    settings = get_settings()
    candidates: list[str] = []
    for directory in (settings.model_dir, settings.legacy_model_dir, "models"):
        if not os.path.isdir(directory):
            continue
        for name in os.listdir(directory):
            if name.startswith("iforest_") and name.endswith(".joblib"):
                candidates.append(os.path.join(directory, name))
    if not candidates:
        return None
    candidates.sort(reverse=True)
    return joblib.load(candidates[0])
