from __future__ import annotations
from sqlalchemy import select
from app.core.database import session_scope
from app.models.orm import ForestModel

def save_record(
    version: str,
    contamination: float,
    threshold: float,
    features: list[str],
) -> None:
    with session_scope() as session:
        existing = session.execute(
            select(ForestModel).where(ForestModel.version == version)
        ).scalar_one_or_none()
        if existing is None:
            session.add(
                ForestModel(
                    version=version,
                    features=",".join(features),
                    contamination=contamination,
                    threshold=threshold,
                )
            )
        else:
            existing.features = ",".join(features)
            existing.contamination = contamination
            existing.threshold = threshold
        session.commit()
