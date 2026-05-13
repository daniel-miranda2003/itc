-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Genero" AS ENUM ('MASCULINO', 'FEMENINO', 'OTRO');

-- CreateEnum
CREATE TYPE "TipoPago" AS ENUM ('CONTADO', 'MENSUAL');

-- CreateEnum
CREATE TYPE "EstadoAsistencia" AS ENUM ('PRESENTE', 'AUSENTE', 'LICENCIA', 'TARDE');

-- CreateEnum
CREATE TYPE "DiaSemana" AS ENUM ('LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES', 'SABADO', 'DOMINGO');

-- CreateEnum
CREATE TYPE "Turno" AS ENUM ('MANANA', 'TARDE', 'NOCHE');

-- CreateEnum
CREATE TYPE "TipoActividad" AS ENUM ('EXAMEN', 'PRACTICA', 'TAREA', 'PROYECTO', 'OTRO');

-- CreateEnum
CREATE TYPE "MetodoDosFactor" AS ENUM ('APP', 'SMS', 'CORREO');

-- CreateTable
CREATE TABLE "roles" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "nombre" VARCHAR(60) NOT NULL,
    "estado" BOOLEAN NOT NULL DEFAULT true,
    "creadoEn" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "usuarios" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "correo" VARCHAR(120) NOT NULL,
    "contrasena" VARCHAR(255) NOT NULL,
    "correoVerificadoEn" TIMESTAMPTZ(6),
    "estado" BOOLEAN NOT NULL DEFAULT true,
    "eliminadoEn" TIMESTAMPTZ(6),
    "rolId" UUID NOT NULL,
    "dosFactorHabilitado" BOOLEAN NOT NULL DEFAULT false,
    "dosFactorSecreto" VARCHAR(64),
    "dosFactorMetodo" "MetodoDosFactor",
    "tokenRecuperacion" VARCHAR(128),
    "tokenRecuperacionExpira" TIMESTAMPTZ(6),
    "creadoPor" UUID,
    "actualizadoPor" UUID,
    "creadoEn" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "periodos_academicos" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "nombre" VARCHAR(80) NOT NULL,
    "fechaInicio" TIMESTAMPTZ(6) NOT NULL,
    "fechaFin" TIMESTAMPTZ(6) NOT NULL,
    "estado" BOOLEAN NOT NULL DEFAULT true,
    "creadoPor" UUID,
    "actualizadoPor" UUID,
    "creadoEn" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "periodos_academicos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "modalidades" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "nombre" VARCHAR(50) NOT NULL,
    "duracionMeses" INTEGER NOT NULL,
    "estado" BOOLEAN NOT NULL DEFAULT true,
    "creadoPor" UUID,
    "actualizadoPor" UUID,
    "creadoEn" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "modalidades_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "programas" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "codigo" VARCHAR(30) NOT NULL,
    "nombre" VARCHAR(120) NOT NULL,
    "estado" BOOLEAN NOT NULL DEFAULT true,
    "eliminadoEn" TIMESTAMPTZ(6),
    "creadoPor" UUID,
    "actualizadoPor" UUID,
    "creadoEn" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "programas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "aulas" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "codigo" VARCHAR(30) NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "ubicacion" VARCHAR(120),
    "capacidad" INTEGER,
    "estado" BOOLEAN NOT NULL DEFAULT true,
    "eliminadoEn" TIMESTAMPTZ(6),
    "creadoPor" UUID,
    "actualizadoPor" UUID,
    "creadoEn" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "aulas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "docentes" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "apellido" VARCHAR(100) NOT NULL,
    "segundoApellido" VARCHAR(100),
    "nombre" VARCHAR(100) NOT NULL,
    "ci" VARCHAR(15) NOT NULL,
    "fechaNacimiento" DATE,
    "lugarNacimiento" VARCHAR(200),
    "telefono" VARCHAR(10) NOT NULL,
    "genero" "Genero" NOT NULL,
    "especialidad" VARCHAR(255),
    "correo" VARCHAR(120),
    "contrasena" VARCHAR(255),
    "estado" BOOLEAN NOT NULL DEFAULT true,
    "eliminadoEn" TIMESTAMPTZ(6),
    "creadoPor" UUID,
    "actualizadoPor" UUID,
    "creadoEn" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "docentes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "estudiantes" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "apellido" VARCHAR(100) NOT NULL,
    "segundoApellido" VARCHAR(100) NOT NULL,
    "nombre" VARCHAR(100) NOT NULL,
    "ci" VARCHAR(15),
    "correo" VARCHAR(120),
    "telefono" VARCHAR(10) NOT NULL,
    "genero" "Genero" NOT NULL,
    "fechaNacimiento" DATE,
    "lugarNacimiento" VARCHAR(200),
    "imagen" VARCHAR(255),
    "codigoQr" UUID NOT NULL DEFAULT gen_random_uuid(),
    "estado" BOOLEAN NOT NULL DEFAULT true,
    "eliminadoEn" TIMESTAMPTZ(6),
    "appHabilitada" BOOLEAN NOT NULL DEFAULT true,
    "appContrasenaHash" VARCHAR(255),
    "appUsuario" VARCHAR(60),
    "appTokenFcm" VARCHAR(255),
    "creadoPor" UUID,
    "actualizadoPor" UUID,
    "creadoEn" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "estudiantes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contactos_estudiante" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "estudianteId" UUID NOT NULL,
    "nombreCompleto" VARCHAR(120) NOT NULL,
    "relacion" VARCHAR(60) NOT NULL,
    "telefono" VARCHAR(15) NOT NULL,
    "creadoEn" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "contactos_estudiante_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cursos" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "nombre" VARCHAR(100) NOT NULL,
    "paralelo" VARCHAR(100) NOT NULL,
    "descripcion" TEXT,
    "costo" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "fechaInicio" TIMESTAMPTZ(6) NOT NULL,
    "fechaFin" TIMESTAMPTZ(6),
    "capacidadMaxima" INTEGER,
    "turno" "Turno" NOT NULL,
    "estado" BOOLEAN NOT NULL DEFAULT true,
    "eliminadoEn" TIMESTAMPTZ(6),
    "docenteId" UUID NOT NULL,
    "modalidadId" UUID NOT NULL,
    "programaId" UUID NOT NULL,
    "periodoId" UUID NOT NULL,
    "creadoPor" UUID,
    "actualizadoPor" UUID,
    "creadoEn" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "cursos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "horarios_curso" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "cursoId" UUID NOT NULL,
    "aulaId" UUID NOT NULL,
    "diaSemana" "DiaSemana" NOT NULL,
    "horaInicio" VARCHAR(5) NOT NULL,
    "horaFin" VARCHAR(5) NOT NULL,
    "creadoEn" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "horarios_curso_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "politicas_calificacion" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "cursoId" UUID NOT NULL,
    "puntajeMinAprobacion" DECIMAL(5,2) NOT NULL,
    "asistenciaMinPct" DECIMAL(5,2) NOT NULL,
    "creadoEn" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "politicas_calificacion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "matriculas" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "estudianteId" UUID NOT NULL,
    "cursoId" UUID NOT NULL,
    "fechaMatricula" TIMESTAMPTZ(6) NOT NULL,
    "tipoPago" "TipoPago" NOT NULL,
    "estado" BOOLEAN NOT NULL DEFAULT true,
    "creadoPor" UUID,
    "actualizadoPor" UUID,
    "creadoEn" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "matriculas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "actividades" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "titulo" VARCHAR(100) NOT NULL,
    "descripcion" TEXT,
    "tipo" "TipoActividad" NOT NULL DEFAULT 'OTRO',
    "pesoPct" DECIMAL(5,2),
    "fechaEntrega" TIMESTAMPTZ(6),
    "publicada" BOOLEAN NOT NULL DEFAULT false,
    "estado" BOOLEAN NOT NULL DEFAULT true,
    "cursoId" UUID NOT NULL,
    "docenteId" UUID NOT NULL,
    "creadoPor" UUID,
    "actualizadoPor" UUID,
    "creadoEn" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "actividades_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "calificaciones" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "actividadId" UUID NOT NULL,
    "estudianteId" UUID NOT NULL,
    "puntaje" DECIMAL(5,2) NOT NULL,
    "retroalimentacion" TEXT,
    "publicada" BOOLEAN NOT NULL DEFAULT false,
    "estado" BOOLEAN NOT NULL DEFAULT true,
    "creadoPor" UUID,
    "actualizadoPor" UUID,
    "creadoEn" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "calificaciones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "asistencias" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "estudianteId" UUID NOT NULL,
    "cursoId" UUID NOT NULL,
    "fecha" TIMESTAMPTZ(6) NOT NULL,
    "estadoAsistencia" "EstadoAsistencia" NOT NULL,
    "entradaEn" TIMESTAMPTZ(6),
    "salidaEn" TIMESTAMPTZ(6),
    "justificacion" VARCHAR(500),
    "creadoEn" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "asistencias_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "feriados_academicos" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "fecha" DATE NOT NULL,
    "nombre" VARCHAR(120) NOT NULL,
    "creadoEn" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "feriados_academicos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "modelos_iforest" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "version" VARCHAR(50) NOT NULL,
    "caracteristicas" TEXT,
    "contaminacion" DOUBLE PRECISION NOT NULL,
    "umbral" DOUBLE PRECISION NOT NULL,
    "creadoEn" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "modelos_iforest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "predicciones_riesgo" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "estudianteId" UUID NOT NULL,
    "cursoId" UUID NOT NULL,
    "puntaje" DOUBLE PRECISION NOT NULL,
    "riesgo01" DOUBLE PRECISION NOT NULL,
    "alerta" BOOLEAN NOT NULL,
    "versionModelo" VARCHAR(50) NOT NULL,
    "umbral" DOUBLE PRECISION NOT NULL,
    "contaminacion" DOUBLE PRECISION NOT NULL,
    "creadoEn" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "predicciones_riesgo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "alertas_desercion" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "estudianteId" UUID NOT NULL,
    "cursoId" UUID NOT NULL,
    "riesgo01" DOUBLE PRECISION NOT NULL,
    "alerta" BOOLEAN NOT NULL,
    "versionModelo" VARCHAR(50) NOT NULL,
    "umbral" DOUBLE PRECISION NOT NULL,
    "contaminacion" DOUBLE PRECISION NOT NULL,
    "canal" VARCHAR(20) NOT NULL DEFAULT 'email',
    "mensaje" TEXT,
    "enviadoEn" TIMESTAMPTZ(6),
    "creadoEn" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "alertas_desercion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notificaciones" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "titulo" VARCHAR(200) NOT NULL,
    "mensaje" TEXT NOT NULL,
    "nivel" VARCHAR(10) NOT NULL,
    "datos" JSONB,
    "creadoPorNombre" VARCHAR(50),
    "creadoEn" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "notificaciones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "destinatarios_notificacion" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "notificacionId" UUID NOT NULL,
    "usuarioId" UUID NOT NULL,
    "leidoEn" TIMESTAMPTZ(6),
    "eliminadoEn" TIMESTAMPTZ(6),
    "creadoEn" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "destinatarios_notificacion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "eventos_auditoria" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "usuarioId" UUID,
    "metodo" VARCHAR(10) NOT NULL,
    "ruta" VARCHAR(255) NOT NULL,
    "accion" VARCHAR(255),
    "ip" VARCHAR(45),
    "agenteUsuario" TEXT,
    "carga" JSONB,
    "creadoPor" UUID,
    "actualizadoPor" UUID,
    "creadoEn" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "eventos_auditoria_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sesiones_login" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "usuarioId" UUID NOT NULL,
    "ip" VARCHAR(45),
    "agenteUsuario" TEXT,
    "iniciadaEn" TIMESTAMPTZ(6) NOT NULL,
    "finalizadaEn" TIMESTAMPTZ(6),
    "creadoPor" UUID,
    "actualizadoPor" UUID,
    "creadoEn" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "sesiones_login_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "roles_nombre_key" ON "roles"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_correo_key" ON "usuarios"("correo");

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_tokenRecuperacion_key" ON "usuarios"("tokenRecuperacion");

-- CreateIndex
CREATE INDEX "usuarios_rolId_idx" ON "usuarios"("rolId");

-- CreateIndex
CREATE INDEX "usuarios_estado_idx" ON "usuarios"("estado");

-- CreateIndex
CREATE INDEX "usuarios_eliminadoEn_idx" ON "usuarios"("eliminadoEn");

-- CreateIndex
CREATE UNIQUE INDEX "periodos_academicos_nombre_key" ON "periodos_academicos"("nombre");

-- CreateIndex
CREATE INDEX "periodos_academicos_fechaInicio_fechaFin_idx" ON "periodos_academicos"("fechaInicio", "fechaFin");

-- CreateIndex
CREATE INDEX "periodos_academicos_estado_idx" ON "periodos_academicos"("estado");

-- CreateIndex
CREATE UNIQUE INDEX "modalidades_nombre_key" ON "modalidades"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "programas_codigo_key" ON "programas"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "programas_nombre_key" ON "programas"("nombre");

-- CreateIndex
CREATE INDEX "programas_estado_idx" ON "programas"("estado");

-- CreateIndex
CREATE UNIQUE INDEX "aulas_codigo_key" ON "aulas"("codigo");

-- CreateIndex
CREATE INDEX "aulas_estado_idx" ON "aulas"("estado");

-- CreateIndex
CREATE UNIQUE INDEX "docentes_ci_key" ON "docentes"("ci");

-- CreateIndex
CREATE UNIQUE INDEX "docentes_correo_key" ON "docentes"("correo");

-- CreateIndex
CREATE INDEX "docentes_estado_idx" ON "docentes"("estado");

-- CreateIndex
CREATE INDEX "docentes_ci_idx" ON "docentes"("ci");

-- CreateIndex
CREATE UNIQUE INDEX "estudiantes_ci_key" ON "estudiantes"("ci");

-- CreateIndex
CREATE UNIQUE INDEX "estudiantes_correo_key" ON "estudiantes"("correo");

-- CreateIndex
CREATE UNIQUE INDEX "estudiantes_codigoQr_key" ON "estudiantes"("codigoQr");

-- CreateIndex
CREATE UNIQUE INDEX "estudiantes_appUsuario_key" ON "estudiantes"("appUsuario");

-- CreateIndex
CREATE INDEX "estudiantes_estado_idx" ON "estudiantes"("estado");

-- CreateIndex
CREATE INDEX "estudiantes_ci_idx" ON "estudiantes"("ci");

-- CreateIndex
CREATE INDEX "estudiantes_codigoQr_idx" ON "estudiantes"("codigoQr");

-- CreateIndex
CREATE INDEX "contactos_estudiante_estudianteId_idx" ON "contactos_estudiante"("estudianteId");

-- CreateIndex
CREATE INDEX "cursos_docenteId_idx" ON "cursos"("docenteId");

-- CreateIndex
CREATE INDEX "cursos_modalidadId_idx" ON "cursos"("modalidadId");

-- CreateIndex
CREATE INDEX "cursos_periodoId_idx" ON "cursos"("periodoId");

-- CreateIndex
CREATE INDEX "cursos_programaId_idx" ON "cursos"("programaId");

-- CreateIndex
CREATE INDEX "cursos_estado_idx" ON "cursos"("estado");

-- CreateIndex
CREATE UNIQUE INDEX "cursos_nombre_paralelo_periodoId_key" ON "cursos"("nombre", "paralelo", "periodoId");

-- CreateIndex
CREATE INDEX "horarios_curso_aulaId_diaSemana_horaInicio_horaFin_idx" ON "horarios_curso"("aulaId", "diaSemana", "horaInicio", "horaFin");

-- CreateIndex
CREATE UNIQUE INDEX "horarios_curso_cursoId_diaSemana_horaInicio_horaFin_key" ON "horarios_curso"("cursoId", "diaSemana", "horaInicio", "horaFin");

-- CreateIndex
CREATE UNIQUE INDEX "politicas_calificacion_cursoId_key" ON "politicas_calificacion"("cursoId");

-- CreateIndex
CREATE INDEX "matriculas_cursoId_estado_idx" ON "matriculas"("cursoId", "estado");

-- CreateIndex
CREATE INDEX "matriculas_estudianteId_estado_idx" ON "matriculas"("estudianteId", "estado");

-- CreateIndex
CREATE UNIQUE INDEX "matriculas_estudianteId_cursoId_key" ON "matriculas"("estudianteId", "cursoId");

-- CreateIndex
CREATE INDEX "actividades_cursoId_estado_idx" ON "actividades"("cursoId", "estado");

-- CreateIndex
CREATE INDEX "actividades_docenteId_idx" ON "actividades"("docenteId");

-- CreateIndex
CREATE INDEX "calificaciones_estudianteId_idx" ON "calificaciones"("estudianteId");

-- CreateIndex
CREATE UNIQUE INDEX "calificaciones_actividadId_estudianteId_key" ON "calificaciones"("actividadId", "estudianteId");

-- CreateIndex
CREATE INDEX "asistencias_cursoId_fecha_idx" ON "asistencias"("cursoId", "fecha");

-- CreateIndex
CREATE INDEX "asistencias_estudianteId_fecha_idx" ON "asistencias"("estudianteId", "fecha");

-- CreateIndex
CREATE INDEX "asistencias_estadoAsistencia_fecha_idx" ON "asistencias"("estadoAsistencia", "fecha");

-- CreateIndex
CREATE UNIQUE INDEX "asistencias_estudianteId_cursoId_fecha_key" ON "asistencias"("estudianteId", "cursoId", "fecha");

-- CreateIndex
CREATE UNIQUE INDEX "feriados_academicos_fecha_key" ON "feriados_academicos"("fecha");

-- CreateIndex
CREATE INDEX "feriados_academicos_fecha_idx" ON "feriados_academicos"("fecha");

-- CreateIndex
CREATE UNIQUE INDEX "modelos_iforest_version_key" ON "modelos_iforest"("version");

-- CreateIndex
CREATE UNIQUE INDEX "predicciones_riesgo_estudianteId_cursoId_versionModelo_key" ON "predicciones_riesgo"("estudianteId", "cursoId", "versionModelo");

-- CreateIndex
CREATE INDEX "alertas_desercion_estudianteId_cursoId_creadoEn_idx" ON "alertas_desercion"("estudianteId", "cursoId", "creadoEn");

-- CreateIndex
CREATE INDEX "notificaciones_nivel_creadoEn_idx" ON "notificaciones"("nivel", "creadoEn");

-- CreateIndex
CREATE INDEX "destinatarios_notificacion_usuarioId_leidoEn_idx" ON "destinatarios_notificacion"("usuarioId", "leidoEn");

-- CreateIndex
CREATE UNIQUE INDEX "destinatarios_notificacion_notificacionId_usuarioId_key" ON "destinatarios_notificacion"("notificacionId", "usuarioId");

-- CreateIndex
CREATE INDEX "eventos_auditoria_usuarioId_idx" ON "eventos_auditoria"("usuarioId");

-- CreateIndex
CREATE INDEX "eventos_auditoria_creadoEn_idx" ON "eventos_auditoria"("creadoEn");

-- CreateIndex
CREATE INDEX "sesiones_login_usuarioId_idx" ON "sesiones_login"("usuarioId");

-- CreateIndex
CREATE INDEX "sesiones_login_iniciadaEn_idx" ON "sesiones_login"("iniciadaEn");

-- AddForeignKey
ALTER TABLE "usuarios" ADD CONSTRAINT "usuarios_rolId_fkey" FOREIGN KEY ("rolId") REFERENCES "roles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contactos_estudiante" ADD CONSTRAINT "contactos_estudiante_estudianteId_fkey" FOREIGN KEY ("estudianteId") REFERENCES "estudiantes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cursos" ADD CONSTRAINT "cursos_docenteId_fkey" FOREIGN KEY ("docenteId") REFERENCES "docentes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cursos" ADD CONSTRAINT "cursos_modalidadId_fkey" FOREIGN KEY ("modalidadId") REFERENCES "modalidades"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cursos" ADD CONSTRAINT "cursos_programaId_fkey" FOREIGN KEY ("programaId") REFERENCES "programas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cursos" ADD CONSTRAINT "cursos_periodoId_fkey" FOREIGN KEY ("periodoId") REFERENCES "periodos_academicos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "horarios_curso" ADD CONSTRAINT "horarios_curso_aulaId_fkey" FOREIGN KEY ("aulaId") REFERENCES "aulas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "horarios_curso" ADD CONSTRAINT "horarios_curso_cursoId_fkey" FOREIGN KEY ("cursoId") REFERENCES "cursos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "politicas_calificacion" ADD CONSTRAINT "politicas_calificacion_cursoId_fkey" FOREIGN KEY ("cursoId") REFERENCES "cursos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "matriculas" ADD CONSTRAINT "matriculas_cursoId_fkey" FOREIGN KEY ("cursoId") REFERENCES "cursos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "matriculas" ADD CONSTRAINT "matriculas_estudianteId_fkey" FOREIGN KEY ("estudianteId") REFERENCES "estudiantes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "actividades" ADD CONSTRAINT "actividades_cursoId_fkey" FOREIGN KEY ("cursoId") REFERENCES "cursos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "actividades" ADD CONSTRAINT "actividades_docenteId_fkey" FOREIGN KEY ("docenteId") REFERENCES "docentes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "calificaciones" ADD CONSTRAINT "calificaciones_actividadId_fkey" FOREIGN KEY ("actividadId") REFERENCES "actividades"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "calificaciones" ADD CONSTRAINT "calificaciones_estudianteId_fkey" FOREIGN KEY ("estudianteId") REFERENCES "estudiantes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asistencias" ADD CONSTRAINT "asistencias_cursoId_fkey" FOREIGN KEY ("cursoId") REFERENCES "cursos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asistencias" ADD CONSTRAINT "asistencias_estudianteId_fkey" FOREIGN KEY ("estudianteId") REFERENCES "estudiantes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "alertas_desercion" ADD CONSTRAINT "alertas_desercion_cursoId_fkey" FOREIGN KEY ("cursoId") REFERENCES "cursos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "alertas_desercion" ADD CONSTRAINT "alertas_desercion_estudianteId_fkey" FOREIGN KEY ("estudianteId") REFERENCES "estudiantes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "destinatarios_notificacion" ADD CONSTRAINT "destinatarios_notificacion_notificacionId_fkey" FOREIGN KEY ("notificacionId") REFERENCES "notificaciones"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "destinatarios_notificacion" ADD CONSTRAINT "destinatarios_notificacion_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "eventos_auditoria" ADD CONSTRAINT "eventos_auditoria_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "eventos_auditoria" ADD CONSTRAINT "eventos_auditoria_creadoPor_fkey" FOREIGN KEY ("creadoPor") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "eventos_auditoria" ADD CONSTRAINT "eventos_auditoria_actualizadoPor_fkey" FOREIGN KEY ("actualizadoPor") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sesiones_login" ADD CONSTRAINT "sesiones_login_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sesiones_login" ADD CONSTRAINT "sesiones_login_creadoPor_fkey" FOREIGN KEY ("creadoPor") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sesiones_login" ADD CONSTRAINT "sesiones_login_actualizadoPor_fkey" FOREIGN KEY ("actualizadoPor") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;
