import { AdminPanelRepository } from "../../modules/admin-panel/adminPanel.repository";
import { AdminParaleloInfo, AdminHorarioInfo, AdminEstudianteInfo, AdminParaleloDetalle, AdminActividadInfo, AdminCalificacionInfo, AdminAsistenciaInfo, AdminDiaClaseInfo, AdminPoliticaCalificacionInfo, } from "../../modules/admin-panel/adminPanel.entity";
import { formatDateTime } from "../../utils/date";
const DIA_ORDEN = {
    LUNES: 1, MARTES: 2, MIERCOLES: 3, JUEVES: 4, VIERNES: 5, SABADO: 6, DOMINGO: 7,
};
const DIA_MAP = {
    "0": "DOMINGO", "1": "LUNES", "2": "MARTES", "3": "MIERCOLES",
    "4": "JUEVES", "5": "VIERNES", "6": "SABADO",
};
export class AdminPanelService {
    static async listarParalelos() {
        const rows = await AdminPanelRepository.findAllParalelos();
        return rows.map((r) => new AdminParaleloInfo({
            id: r.id,
            codigo: r.codigo,
            nombre: r.nombre,
            turno: r.turno,
            cursoId: r.cursoId,
            cursoNombre: r.cursos?.nombre,
            docenteNombre: r.docentes ? `${r.docentes.nombre} ${r.docentes.apellido}` : "",
            modalidadNombre: r.cursos?.modalidades?.nombre,
            programaNombre: r.cursos?.programas?.nombre,
            periodoNombre: r.cursos?.periodos_academicos?.nombre,
            estudiantesCount: r._count?.matriculas ?? 0,
        }));
    }
    static async detalleParalelo(paraleloId) {
        const paralelo = await AdminPanelRepository.findParaleloById(paraleloId);
        if (!paralelo)
            throw new Error("Paralelo no encontrado");
        const rows = await AdminPanelRepository.findEstudiantesByParaleloId(paraleloId);
        const horarioRows = await AdminPanelRepository.findHorariosByParaleloId(paraleloId);
        const estudiantes = rows.map((r) => new AdminEstudianteInfo({
            id: r.estudiantes.id,
            nombre: r.estudiantes.nombre,
            apellido: r.estudiantes.apellido,
            segundoApellido: r.estudiantes.segundoApellido,
            ci: r.estudiantes.ci,
            correo: r.estudiantes.correo,
            telefono: r.estudiantes.telefono,
            matriculaId: r.id,
        }));
        const horarios = horarioRows.map((h) => new AdminHorarioInfo({
            id: h.id,
            diaSemana: h.diaSemana,
            horaInicio: h.horaInicio,
            horaFin: h.horaFin,
            aulaNombre: h.aulas?.nombre || "",
            aulaCodigo: h.aulas?.codigo || "",
            paraleloId,
            paraleloNombre: paralelo.nombre,
            cursoNombre: paralelo.cursos?.nombre || "",
        }));
        return new AdminParaleloDetalle({
            paraleloId: paralelo.id,
            paraleloNombre: paralelo.nombre,
            paraleloCodigo: paralelo.codigo,
            turno: paralelo.turno,
            cursoId: paralelo.cursoId,
            cursoNombre: paralelo.cursos?.nombre || "",
            modalidadNombre: paralelo.cursos?.modalidades?.nombre || "",
            programaNombre: paralelo.cursos?.programas?.nombre || "",
            periodoNombre: paralelo.cursos?.periodos_academicos?.nombre || "",
            docenteNombre: paralelo.docentes ? `${paralelo.docentes.nombre} ${paralelo.docentes.apellido}` : "",
            horarios,
            estudiantes,
            estudiantesCount: estudiantes.length,
        });
    }
    static async actividadesDeParalelo(paraleloId) {
        const rows = await AdminPanelRepository.findActividadesByParaleloId(paraleloId);
        return rows.map((a) => new AdminActividadInfo({
            id: a.id,
            titulo: a.titulo,
            descripcion: a.descripcion,
            tipo: a.tipo,
            pesoPct: a.pesoPct ? Number(a.pesoPct) : null,
            fechaEntrega: a.fechaEntrega?.toISOString() || null,
            publicada: a.publicada,
            estado: a.estado,
            docenteId: a.docenteId,
            paraleloId: a.paraleloId,
            paraleloNombre: a.paralelos?.nombre || "",
            creadoEn: formatDateTime(a.creadoEn),
            actualizadoEn: formatDateTime(a.actualizadoEn),
        }));
    }
    static async crearActividad(paraleloId, data, userId) {
        const paralelo = await AdminPanelRepository.findParaleloById(paraleloId);
        if (!paralelo)
            throw new Error("Paralelo no encontrado");
        const row = await AdminPanelRepository.createActividad({
            titulo: data.titulo.toUpperCase(),
            descripcion: data.descripcion,
            tipo: data.tipo,
            pesoPct: data.pesoPct,
            fechaEntrega: data.fechaEntrega ? new Date(data.fechaEntrega) : null,
            docenteId: paralelo.docenteId,
            paraleloId,
            actualizadoEn: new Date(),
        });
        return new AdminActividadInfo({
            id: row.id,
            titulo: row.titulo,
            descripcion: row.descripcion,
            tipo: row.tipo,
            pesoPct: row.pesoPct ? Number(row.pesoPct) : null,
            fechaEntrega: row.fechaEntrega?.toISOString() || null,
            publicada: row.publicada,
            estado: row.estado,
            docenteId: row.docenteId,
            paraleloId: row.paraleloId,
            paraleloNombre: paralelo.nombre || "",
            creadoEn: formatDateTime(row.creadoEn),
            actualizadoEn: formatDateTime(row.actualizadoEn),
        });
    }
    static async actualizarActividad(id, data) {
        const existing = await AdminPanelRepository.findActividadById(id);
        if (!existing)
            throw new Error("Actividad no encontrada");
        const updateData = { actualizadoEn: new Date() };
        if (data.titulo !== undefined)
            updateData.titulo = data.titulo.toUpperCase();
        if (data.descripcion !== undefined)
            updateData.descripcion = data.descripcion;
        if (data.tipo !== undefined)
            updateData.tipo = data.tipo;
        if (data.pesoPct !== undefined)
            updateData.pesoPct = data.pesoPct;
        if (data.fechaEntrega !== undefined)
            updateData.fechaEntrega = data.fechaEntrega ? new Date(data.fechaEntrega) : null;
        if (data.publicada !== undefined)
            updateData.publicada = data.publicada;
        if (data.estado !== undefined)
            updateData.estado = data.estado;
        const row = await AdminPanelRepository.updateActividad(id, updateData);
        return new AdminActividadInfo({
            id: row.id,
            titulo: row.titulo,
            descripcion: row.descripcion,
            tipo: row.tipo,
            pesoPct: row.pesoPct ? Number(row.pesoPct) : null,
            fechaEntrega: row.fechaEntrega?.toISOString() || null,
            publicada: row.publicada,
            estado: row.estado,
            docenteId: row.docenteId,
            paraleloId: row.paraleloId,
            paraleloNombre: existing.paralelos?.nombre || "",
            creadoEn: formatDateTime(row.creadoEn),
            actualizadoEn: formatDateTime(row.actualizadoEn),
        });
    }
    static async eliminarActividad(id) {
        const existing = await AdminPanelRepository.findActividadById(id);
        if (!existing)
            throw new Error("Actividad no encontrada");
        await AdminPanelRepository.updateActividad(id, { estado: false, actualizadoEn: new Date() });
        return { deleted: true };
    }
    static async horarioParalelo(paraleloId) {
        const rows = await AdminPanelRepository.findHorariosByParaleloId(paraleloId);
        return rows.map((h) => new AdminHorarioInfo({
            id: h.id,
            diaSemana: h.diaSemana,
            horaInicio: h.horaInicio,
            horaFin: h.horaFin,
            aulaNombre: h.aulas?.nombre || "",
            aulaCodigo: h.aulas?.codigo || "",
            paraleloId,
            paraleloNombre: "",
            cursoNombre: "",
        })).sort((a, b) => (DIA_ORDEN[a.diaSemana] ?? 99) - (DIA_ORDEN[b.diaSemana] ?? 99));
    }
    static async calificacionesDeActividad(actividadId) {
        const existing = await AdminPanelRepository.findCalificacionesByActividadId(actividadId);
        if (existing.length > 0) {
            return existing.map((r) => new AdminCalificacionInfo({
                id: r.id,
                actividadId: r.actividadId,
                estudianteId: r.estudianteId,
                estudianteNombre: `${r.estudiantes?.apellido || ""} ${r.estudiantes?.nombre || ""}`.trim(),
                estudianteApellido: r.estudiantes?.segundoApellido || "",
                puntaje: Number(r.puntaje),
                retroalimentacion: r.retroalimentacion,
                publicada: r.publicada,
            }));
        }
        const actividad = await AdminPanelRepository.findActividadById(actividadId);
        if (!actividad)
            throw new Error("Actividad no encontrada");
        const matriculas = await AdminPanelRepository.findMatriculasByParalelo(actividad.paraleloId);
        return matriculas.map((m) => new AdminCalificacionInfo({
            id: "",
            actividadId,
            estudianteId: m.estudiantes.id,
            estudianteNombre: `${m.estudiantes.apellido || ""} ${m.estudiantes.nombre || ""}`.trim(),
            estudianteApellido: m.estudiantes.segundoApellido || "",
            puntaje: 0,
            retroalimentacion: null,
            publicada: false,
        }));
    }
    static async guardarCalificaciones(actividadId, data) {
        for (const registro of data.registros) {
            await AdminPanelRepository.upsertCalificacion({ actividadId_estudianteId: { actividadId, estudianteId: registro.estudianteId } }, {
                actividadId,
                estudianteId: registro.estudianteId,
                puntaje: registro.puntaje,
                retroalimentacion: registro.retroalimentacion,
                actualizadoEn: new Date(),
            }, {
                puntaje: registro.puntaje,
                retroalimentacion: registro.retroalimentacion,
                actualizadoEn: new Date(),
            });
        }
        return { success: true, message: "Calificaciones guardadas correctamente" };
    }
    static async publicarCalificaciones(actividadId) {
        await AdminPanelRepository.updateManyCalificaciones({ actividadId }, { publicada: true });
        const updated = await AdminPanelRepository.updateActividad(actividadId, { publicada: true });
        return updated;
    }
    static async despublicarCalificaciones(actividadId) {
        const existing = await AdminPanelRepository.findActividadById(actividadId);
        if (!existing)
            throw new Error("Actividad no encontrada");
        await AdminPanelRepository.updateManyCalificaciones({ actividadId }, { publicada: false });
        const updated = await AdminPanelRepository.updateActividad(actividadId, { publicada: false });
        return updated;
    }
    static async validarDiaClase(paraleloId, fecha) {
        const date = new Date(fecha + "T00:00:00");
        const diaSemana = DIA_MAP[date.getDay()];
        if (!diaSemana)
            throw new Error("Fecha inválida");
        const horarios = await AdminPanelRepository.findDiasClaseByParaleloId(paraleloId);
        if (horarios.length === 0)
            throw new Error("Este paralelo no tiene horarios asignados");
        const tieneClase = horarios.some((h) => h.diaSemana === diaSemana);
        if (!tieneClase) {
            throw new Error(`No hay clases programadas para ${diaSemana.toLowerCase()} en este paralelo`);
        }
    }
    static async obtenerDiasClase(paraleloId) {
        const horarios = await AdminPanelRepository.findDiasClaseByParaleloId(paraleloId);
        return horarios.map((h) => new AdminDiaClaseInfo({ diaSemana: h.diaSemana, horaInicio: h.horaInicio, horaFin: h.horaFin }));
    }
    static async asistenciasDeParalelo(paraleloId, fecha) {
        await this.validarDiaClase(paraleloId, fecha);
        const existing = await AdminPanelRepository.findAsistenciasByParaleloId(paraleloId, fecha);
        if (existing.length > 0) {
            return existing.map((r) => new AdminAsistenciaInfo({
                id: r.id,
                estudianteId: r.estudianteId,
                estudianteNombre: `${r.estudiantes?.apellido || ""} ${r.estudiantes?.segundoApellido || ""} ${r.estudiantes?.nombre || ""}`.trim(),
                estudiantePaterno: r.estudiantes?.apellido || "",
                estudianteMaterno: r.estudiantes?.segundoApellido || "",
                estudianteNombres: r.estudiantes?.nombre || "",
                estudianteImagen: r.estudiantes?.imagen,
                fecha: formatDateTime(new Date(fecha + "T00:00:00")),
                estadoAsistencia: r.estadoAsistencia,
                entradaEn: r.entradaEn ? formatDateTime(r.entradaEn) : null,
                salidaEn: r.salidaEn ? formatDateTime(r.salidaEn) : null,
                justificacion: r.justificacion,
            }));
        }
        const matriculas = await AdminPanelRepository.findMatriculasByParalelo(paraleloId);
        return matriculas.map((m) => new AdminAsistenciaInfo({
            id: "",
            estudianteId: m.estudiantes.id,
            estudianteNombre: `${m.estudiantes.apellido || ""} ${m.estudiantes.segundoApellido || ""} ${m.estudiantes.nombre || ""}`.trim(),
            estudiantePaterno: m.estudiantes.apellido || "",
            estudianteMaterno: m.estudiantes.segundoApellido || "",
            estudianteNombres: m.estudiantes.nombre || "",
            estudianteImagen: m.estudiantes.imagen,
            fecha: formatDateTime(new Date(fecha + "T00:00:00")),
            estadoAsistencia: "",
            entradaEn: null,
            salidaEn: null,
            justificacion: null,
        }));
    }
    static async guardarAsistencias(paraleloId, data) {
        await this.validarDiaClase(paraleloId, data.fecha);
        const fechaDate = new Date(data.fecha + "T00:00:00");
        for (const registro of data.registros) {
            await AdminPanelRepository.upsertAsistencia({ estudianteId_paraleloId_fecha: { estudianteId: registro.estudianteId, paraleloId, fecha: fechaDate } }, {
                estudianteId: registro.estudianteId,
                paraleloId,
                fecha: fechaDate,
                estadoAsistencia: registro.estadoAsistencia,
                justificacion: registro.justificacion,
                actualizadoEn: new Date(),
            }, {
                estadoAsistencia: registro.estadoAsistencia,
                justificacion: registro.justificacion,
                actualizadoEn: new Date(),
            });
        }
        return { success: true, message: "Asistencias guardadas correctamente" };
    }
    static async diasClaseParalelo(paraleloId) {
        const rows = await AdminPanelRepository.findDiasClaseByParaleloId(paraleloId);
        return [...new Set(rows.map((r) => r.diaSemana))];
    }
    static async politicasCalificacion(paraleloId) {
        const paralelo = await AdminPanelRepository.findParaleloById(paraleloId);
        if (!paralelo)
            return null;
        const row = await AdminPanelRepository.findPoliticasByCursoId(paralelo.cursoId);
        if (!row)
            return null;
        return new AdminPoliticaCalificacionInfo({
            cursoId: row.cursoId,
            puntajeMinAprobacion: Number(row.puntajeMinAprobacion),
            asistenciaMinPct: Number(row.asistenciaMinPct),
        });
    }
    static async actualizarPoliticas(paraleloId, data) {
        const paralelo = await AdminPanelRepository.findParaleloById(paraleloId);
        if (!paralelo)
            throw new Error("Paralelo no encontrado");
        const now = new Date();
        const row = await AdminPanelRepository.upsertPoliticas({ cursoId: paralelo.cursoId }, {
            cursoId: paralelo.cursoId,
            puntajeMinAprobacion: data.puntajeMinAprobacion,
            asistenciaMinPct: data.asistenciaMinPct,
            creadoEn: now,
            actualizadoEn: now,
        }, {
            puntajeMinAprobacion: data.puntajeMinAprobacion,
            asistenciaMinPct: data.asistenciaMinPct,
            actualizadoEn: new Date(),
        });
        return new AdminPoliticaCalificacionInfo({
            cursoId: row.cursoId,
            puntajeMinAprobacion: Number(row.puntajeMinAprobacion),
            asistenciaMinPct: Number(row.asistenciaMinPct),
        });
    }
}
