from __future__ import annotations
import uuid
from datetime import datetime, timedelta, timezone
import pandas as pd
from sqlalchemy import and_, case, cast, func, or_, select, Float, Integer, String
from app.core.database import session_scope
from app.models.orm import (
    Activity,
    Attendance,
    AttendanceStatus,
    Course,
    Enrollment,
    Grade,
    Modality,
    Section,
    Student,
)

FEATURE_META = {
    "promedio_notas": {"nombre": "Promedio de Notas", "descripcion": "Media aritmética de todas las calificaciones del estudiante en el periodo", "unidad": "0-100"},
    "tendencia_notas": {"nombre": "Tendencia de Notas", "descripcion": "Pendiente lineal de las calificaciones a lo largo del tiempo. Valores negativos indican empeoramiento progresivo", "unidad": "pendiente"},
    "notas_bajas_pct": {"nombre": "% Notas Bajas", "descripcion": "Porcentaje de calificaciones por debajo de 51 (nota mínima de aprobación)", "unidad": "%"},
    "desviacion_notas": {"nombre": "Desviación de Notas", "descripcion": "Desviación estándar de las calificaciones. Alta variabilidad indica inconsistencia académica", "unidad": "puntos"},
    "actividades_entregadas_pct": {"nombre": "% Actividades Entregadas", "descripcion": "Porcentaje de actividades del curso que el estudiante completó y fueron calificadas", "unidad": "%"},
    "asistencia_pct": {"nombre": "Asistencia", "descripcion": "Porcentaje de asistencias marcadas como PRESENTE sobre el total de registros", "unidad": "%"},
    "tardanza_pct": {"nombre": "% Tardanza", "descripcion": "Porcentaje de asistencias marcadas como TARDE. Llegar tarde recurrentemente es un predictor temprano de deserción", "unidad": "%"},
    "ausencias_totales": {"nombre": "Ausencias Totales", "descripcion": "Cantidad total de inasistencias (AUSENTE + LICENCIA) registradas", "unidad": "días"},
    "inasistencias_ultimas_2_semanas": {"nombre": "Ausencias Últ. 2 Semanas", "descripcion": "Cantidad de inasistencias en los últimos 14 días. Señal inmediata de abandono inminente", "unidad": "días"},
    "materias_cursadas": {"nombre": "Materias Cursadas", "descripcion": "Total de materias cursadas por el estudiante hasta la fecha. Mide experiencia y avance en el programa", "unidad": "materias"},
    "turno": {"nombre": "Turno", "descripcion": "Turno de estudio: MAÑANA, TARDE o NOCHE. La deserción varía significativamente por turno", "unidad": "codificado 0-2"},
    "tipo_pago": {"nombre": "Tipo de Pago", "descripcion": "Modalidad de pago: CONTADO (0) o MENSUAL (1). Pago mensual puede correlacionar con menor estabilidad", "unidad": "0=Contado, 1=Mensual"},
    "modalidad": {"nombre": "Modalidad", "descripcion": "Duración del programa: MODULAR (0) o SEMESTRAL (1). La duración influye en la retención", "unidad": "0=Modular, 1=Semestral"},
    "materias_perdidas": {"nombre": "Materias Reprobadas", "descripcion": "Cantidad de materias con calificación final reprobada (estado = false)", "unidad": "materias"},
}

ID_COLUMNS = ["student_id", "group_id", "course_id"]
RESULT_COLUMNS = ID_COLUMNS + list(FEATURE_META.keys())

def grade_stats():
    epoch = func.extract("epoch", Activity.due_date)
    score = Grade.score
    return (
        select(
            Grade.student_id.label("student_id"),
            func.avg(score).cast(Float).label("promedio_notas"),
            func.stddev(score).cast(Float).label("desviacion_notas"),
            (
                func.count().filter(score < 51).cast(Float)
                / func.nullif(func.count(), 0).cast(Float)
                * 100
            ).label("notas_bajas_pct"),
            case(
                (
                    func.count() >= 2,
                    (
                        func.corr(epoch, score)
                        * func.stddev(score)
                        / func.nullif(func.stddev(epoch), 0)
                    ).cast(Float),
                ),
                else_=0.0,
            ).label("tendencia_notas"),
            func.count().filter(Grade.is_active.is_(False)).label(
                "materias_perdidas"
            ),
        )
        .join(Activity, Grade.activity_id == Activity.id)
        .where(Grade.is_published.is_(True))
        .group_by(Grade.student_id)
        .cte("grade_stats")
    )

def attendance_stats(cutoff: datetime):
    absent = Attendance.status.in_([AttendanceStatus.ABSENT, AttendanceStatus.LEAVE])
    return (
        select(
            Attendance.student_id.label("student_id"),
            (
                func.count()
                .filter(Attendance.status == AttendanceStatus.PRESENT)
                .cast(Float)
                / func.nullif(func.count(), 0).cast(Float)
                * 100
            ).label("asistencia_pct"),
            (
                func.count()
                .filter(Attendance.status == AttendanceStatus.LATE)
                .cast(Float)
                / func.nullif(func.count(), 0).cast(Float)
                * 100
            ).label("tardanza_pct"),
            func.count().filter(absent).label("ausencias_totales"),
            func.count()
            .filter(and_(absent, Attendance.date >= cutoff))
            .label("inasistencias_ultimas_2_semanas"),
        )
        .group_by(Attendance.student_id)
        .cte("attendance_stats")
    )

def activities_per_group():
    return (
        select(
            Activity.group_id.label("group_id"),
            func.count().label("total_activities"),
        )
        .where(Activity.is_active.is_(True))
        .group_by(Activity.group_id)
        .cte("activities_per_group")
    )

def student_deliveries():
    return (
        select(
            Grade.student_id.label("student_id"),
            Activity.group_id.label("group_id"),
            func.count().label("delivered"),
        )
        .join(Activity, Grade.activity_id == Activity.id)
        .where(
            Grade.is_active.is_(True),
            Grade.is_published.is_(True),
        )
        .group_by(Grade.student_id, Activity.group_id)
        .cte("student_deliveries")
    )

def subject_counts():
    return (
        select(
            Enrollment.student_id.label("student_id"),
            func.count().label("materias_cursadas"),
        )
        .group_by(Enrollment.student_id)
        .cte("subject_counts")
    )

def fetch_features(group_id: str | None = None) -> pd.DataFrame:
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
        )
        .select_from(Student)
        .join(
            Enrollment,
            and_(
                Enrollment.student_id == Student.id,
                Enrollment.is_active.is_(True),
            ),
        )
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
        .where(Student.is_active.is_(True))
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
    if not rows:
        return pd.DataFrame(columns=RESULT_COLUMNS)
    frame = pd.DataFrame([dict(row) for row in rows])
    frame = frame.reindex(columns=RESULT_COLUMNS)
    return frame
