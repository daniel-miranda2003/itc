from __future__ import annotations
import datetime as dt
import enum
import uuid
from sqlalchemy import (
    Boolean,
    DateTime,
    Enum as SqlEnum,
    ForeignKey,
    Numeric,
    String,
    Float,
    Text,
    func,
)
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


class Shift(str, enum.Enum):
    MORNING = "MANANA"
    AFTERNOON = "TARDE"
    NIGHT = "NOCHE"

class PaymentType(str, enum.Enum):
    CASH = "CONTADO"
    MONTHLY = "MENSUAL"

class AttendanceStatus(str, enum.Enum):
    PRESENT = "PRESENTE"
    ABSENT = "AUSENTE"
    LEAVE = "LICENCIA"
    LATE = "TARDE"

class Student(Base):
    __tablename__ = "estudiantes"
    id: Mapped[uuid.UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True)
    is_active: Mapped[bool] = mapped_column("estado", Boolean, default=True)
    enrollments: Mapped[list["Enrollment"]] = relationship(
        back_populates="student", lazy="raise"
    )

class Enrollment(Base):
    __tablename__ = "matriculas"
    id: Mapped[uuid.UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True)
    student_id: Mapped[uuid.UUID] = mapped_column(
        "estudianteId", PG_UUID(as_uuid=True), ForeignKey("estudiantes.id")
    )
    group_id: Mapped[uuid.UUID] = mapped_column(
        "paraleloId", PG_UUID(as_uuid=True), ForeignKey("paralelos.id")
    )
    payment_type: Mapped[PaymentType] = mapped_column(
        "tipoPago",
        SqlEnum(
            PaymentType,
            name="TipoPago",
            native_enum=True,
            create_type=False,
            values_callable=lambda e: [m.value for m in e],
        ),
    )
    is_active: Mapped[bool] = mapped_column("estado", Boolean, default=True)

    student: Mapped["Student"] = relationship(
        back_populates="enrollments", lazy="raise"
    )

class Section(Base):
    __tablename__ = "paralelos"
    id: Mapped[uuid.UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True)
    course_id: Mapped[uuid.UUID] = mapped_column(
        "cursoId", PG_UUID(as_uuid=True), ForeignKey("cursos.id")
    )
    shift: Mapped[Shift] = mapped_column(
        "turno",
        SqlEnum(
            Shift,
            name="Turno",
            native_enum=True,
            create_type=False,
            values_callable=lambda e: [m.value for m in e],
        ),
    )

class Course(Base):
    __tablename__ = "cursos"
    id: Mapped[uuid.UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True)
    modality_id: Mapped[uuid.UUID] = mapped_column(
        "modalidadId", PG_UUID(as_uuid=True), ForeignKey("modalidades.id")
    )

class Modality(Base):
    __tablename__ = "modalidades"
    id: Mapped[uuid.UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True)
    name: Mapped[str] = mapped_column("nombre", String(50))

class Activity(Base):
    __tablename__ = "actividades"
    id: Mapped[uuid.UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True)
    group_id: Mapped[uuid.UUID] = mapped_column(
        "paraleloId", PG_UUID(as_uuid=True), ForeignKey("paralelos.id")
    )
    due_date: Mapped[dt.datetime | None] = mapped_column(
        "fechaEntrega", DateTime(timezone=True), nullable=True
    )
    is_active: Mapped[bool] = mapped_column("estado", Boolean, default=True)

class Grade(Base):
    __tablename__ = "calificaciones"
    id: Mapped[uuid.UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True)
    activity_id: Mapped[uuid.UUID] = mapped_column(
        "actividadId", PG_UUID(as_uuid=True), ForeignKey("actividades.id")
    )
    student_id: Mapped[uuid.UUID] = mapped_column(
        "estudianteId", PG_UUID(as_uuid=True), ForeignKey("estudiantes.id")
    )
    score: Mapped[float] = mapped_column("puntaje", Numeric(5, 2))
    is_active: Mapped[bool] = mapped_column("estado", Boolean, default=True)
    is_published: Mapped[bool] = mapped_column("publicada", Boolean, default=False)

class Attendance(Base):
    __tablename__ = "asistencias"
    id: Mapped[uuid.UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True)
    student_id: Mapped[uuid.UUID] = mapped_column(
        "estudianteId", PG_UUID(as_uuid=True), ForeignKey("estudiantes.id")
    )
    group_id: Mapped[uuid.UUID] = mapped_column(
        "paraleloId", PG_UUID(as_uuid=True), ForeignKey("paralelos.id")
    )
    date: Mapped[dt.datetime] = mapped_column("fecha", DateTime(timezone=True))
    status: Mapped[AttendanceStatus] = mapped_column(
        "estadoAsistencia",
        SqlEnum(
            AttendanceStatus,
            name="EstadoAsistencia",
            native_enum=True,
            create_type=False,
            values_callable=lambda e: [m.value for m in e],
        ),
    )

class ForestModel(Base):
    __tablename__ = "modelos_iforest"
    id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    version: Mapped[str] = mapped_column(String(50), unique=True)
    features: Mapped[str | None] = mapped_column("caracteristicas", Text, nullable=True)
    contamination: Mapped[float] = mapped_column("contaminacion", Float)
    threshold: Mapped[float] = mapped_column("umbral", Float)
    created_at: Mapped[dt.datetime] = mapped_column(
        "creadoEn",
        DateTime(timezone=True),
        default=lambda: dt.datetime.now(dt.timezone.utc),
        server_default=func.now(),
    )
    updated_at: Mapped[dt.datetime] = mapped_column(
        "actualizadoEn",
        DateTime(timezone=True),
        default=lambda: dt.datetime.now(dt.timezone.utc),
        onupdate=lambda: dt.datetime.now(dt.timezone.utc),
    )
