from __future__ import annotations
import uuid
import pandas as pd
from sqlalchemy import and_, case, cast, func, select, String

from app.core.database import session_scope
from app.models.orm import Enrollment, Student
from app.repositories.features import (
    RESULT_COLUMNS,
    activities_per_group,
    attendance_stats,
    grade_stats,
    student_deliveries,
    subject_counts,
)
from datetime import datetime, timedelta, timezone
from sqlalchemy import Float, Integer, or_
from app.models.orm import Course, Modality, Section

LABEL_COLUMN = "abandoned"

def fetch_labeled(group_id: str | None = None) -> pd.DataFrame:
    cutoff = datetime.now(timezone.utc) - timedelta(days=14)
    grades = grade_stats()
    attendance = attendance_stats(cutoff)
    per_group = activities_per_group()
    deliveries = student_deliveries()
    subjects = subject_counts()
    shift_value = case(
        (cast(Section.shift, String) == "MANANA", 0),
        (cast(Section.shift, String) == "TARDE", 1),
        (cast(Section.shift, String) == "NOCHE", 2),
        else_=1,
    ).cast(Integer)
    payment_value = case(
        (cast(Enrollment.payment_type, String) == "CONTADO", 0),
        (cast(Enrollment.payment_type, String) == "MENSUAL", 1),
        else_=0,
    ).cast(Integer)
    modality_value = case(
        (Modality.name == "MODULAR", 0),
        (Modality.name == "SEMESTRAL", 1),
        else_=0,
    ).cast(Integer)
    delivered_pct = case(
        (
            or_(
                per_group.c.total_activities.is_(None),
                per_group.c.total_activities == 0,
            ),
            100.0,
        ),
        else_=func.coalesce(
            deliveries.c.delivered.cast(Float)
            / per_group.c.total_activities.cast(Float)
            * 100,
            0.0,
        ),
    )
    abandoned_value = case(
        (and_(Student.is_active.is_(True), Enrollment.is_active.is_(True)), 0),
        else_=1,
    )
    stmt = (
        select(
            cast(Student.id, String).label("student_id"),
            cast(Enrollment.group_id, String).label("group_id"),
            cast(Section.course_id, String).label("course_id"),
            func.coalesce(grades.c.promedio_notas, 0.0).label("promedio_notas"),
            func.coalesce(grades.c.tendencia_notas, 0.0).label("tendencia_notas"),
            func.coalesce(grades.c.notas_bajas_pct, 0.0).label("notas_bajas_pct"),
            func.coalesce(grades.c.desviacion_notas, 0.0).label("desviacion_notas"),
            delivered_pct.label("actividades_entregadas_pct"),
            func.coalesce(attendance.c.asistencia_pct, 0.0).label("asistencia_pct"),
            func.coalesce(attendance.c.tardanza_pct, 0.0).label("tardanza_pct"),
            func.coalesce(attendance.c.ausencias_totales, 0).label("ausencias_totales"),
            func.coalesce(
                attendance.c.inasistencias_ultimas_2_semanas, 0
            ).label("inasistencias_ultimas_2_semanas"),
            func.coalesce(subjects.c.materias_cursadas, 1).label("materias_cursadas"),
            shift_value.label("turno"),
            payment_value.label("tipo_pago"),
            modality_value.label("modalidad"),
            func.coalesce(grades.c.materias_perdidas, 0).label("materias_perdidas"),
            abandoned_value.label(LABEL_COLUMN),
        )
        .select_from(Student)
        .join(Enrollment, Enrollment.student_id == Student.id)
        .join(Section, Section.id == Enrollment.group_id)
        .join(Course, Course.id == Section.course_id)
        .outerjoin(Modality, Modality.id == Course.modality_id)
        .outerjoin(grades, grades.c.student_id == Student.id)
        .outerjoin(attendance, attendance.c.student_id == Student.id)
        .outerjoin(per_group, per_group.c.group_id == Enrollment.group_id)
        .outerjoin(
            deliveries,
            and_(
                deliveries.c.student_id == Student.id,
                deliveries.c.group_id == Enrollment.group_id,
            ),
        )
        .outerjoin(subjects, subjects.c.student_id == Student.id)
        .order_by(Student.id)
    )
    if group_id:
        try:
            group_uuid = uuid.UUID(group_id)
        except ValueError as exc:
            raise ValueError(f"paraleloId inválido: {group_id}") from exc
        stmt = stmt.where(Enrollment.group_id == group_uuid)
    with session_scope() as session:
        rows = session.execute(stmt).mappings().all()
    columns = RESULT_COLUMNS + [LABEL_COLUMN]
    if not rows:
        return pd.DataFrame(columns=columns)
    frame = pd.DataFrame([dict(row) for row in rows])
    frame = frame.reindex(columns=columns)
    return frame
