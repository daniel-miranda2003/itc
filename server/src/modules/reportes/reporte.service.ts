import { ReporteRepository } from "@/modules/reportes/reporte.repository";
import { formatDateTime } from "@/utils/date";

export class ReporteService {
  static async obtenerPeriodos() {
    const periodos = await ReporteRepository.findPeriodos();
    return periodos.map((p) => ({
      ...p,
      fechaInicio: formatDateTime(p.fechaInicio),
      fechaFin: formatDateTime(p.fechaFin),
    }));
  }

  static async obtenerCursosByPeriodo(periodoId: string) {
    return ReporteRepository.findCursosByPeriodo(periodoId);
  }

  static async obtenerParalelosByCurso(cursoId: string) {
    return ReporteRepository.findParalelosByCurso(cursoId);
  }

  static async obtenerParalelosByPeriodo(periodoId: string) {
    return ReporteRepository.findParalelosByPeriodo(periodoId);
  }

  static async obtenerMatriculados(params: {
    periodoId: string;
    cursoId?: string;
    paraleloId?: string;
    estado?: string;
    usuarioNombre?: string;
  }) {
    const raw = await ReporteRepository.findMatriculados(params);

    // Get unique paralelo IDs and fetch approval data in bulk
    const paraleloIds = [...new Set(raw.map((m) => m.paraleloId))];
    const aprobacionMap =
      await ReporteRepository.findAprobacionPorParalelos(paraleloIds);

    const data = raw.map((m, idx) => {
      const aprobacion = aprobacionMap[m.paraleloId]?.[m.estudianteId];
      return {
        numero: idx + 1,
        ci: m.estudiantes.ci ?? "",
        apellidoPaterno: m.estudiantes.apellido,
        apellidoMaterno: m.estudiantes.segundoApellido,
        nombres: m.estudiantes.nombre,
        genero: m.estudiantes.genero,
        fechaMatricula: formatDateTime(m.fechaMatricula),
        tipoPago: m.tipoPago,
        curso: m.paralelos.cursos.nombre,
        paralelo: m.paralelos.nombre,
        turno: m.paralelos.turno,
        docente: m.paralelos.docentes
          ? `${m.paralelos.docentes.apellido} ${m.paralelos.docentes.nombre}`
          : "",
        estadoMatricula: m.estado ? "Activo" : "Inactivo",
        // Approval fields — null means no calificaciones/asistencias yet
        aprobado: aprobacion?.aprobado ?? null,
        notaFinal: aprobacion?.notaFinal ?? null,
        pctAsistencia: aprobacion?.pctAsistencia ?? null,
        notaMin: aprobacion?.notaMin ?? null,
        asistenciaMin: aprobacion?.asistenciaMin ?? null,
        apruebaNota: aprobacion?.apruebaNota ?? null,
        apruebaAsistencia: aprobacion?.apruebaAsistencia ?? null,
      };
    });

    const periodoNombre =
      raw[0]?.paralelos?.cursos?.periodos_academicos?.nombre ?? "";

    return {
      data,
      meta: {
        total: data.length,
        periodoNombre,
        generadoEn: formatDateTime(new Date()),
        generadoPor: params.usuarioNombre ?? "Sistema",
      },
    };
  }

  static async obtenerAsistenciaConsolidada(params: {
    paraleloId: string;
    fechaDesde?: string;
    fechaHasta?: string;
    periodoId?: string;
    usuarioNombre?: string;
  }) {
    const raw = await ReporteRepository.findAsistenciaConsolidada(params);

    const periodoNombre = params.periodoId ?? "";

    const data = raw.map((r, idx) => ({
      numero: idx + 1,
      ci: r.estudiante.ci ?? "",
      apellidoPaterno: r.estudiante.apellido,
      apellidoMaterno: r.estudiante.segundoApellido,
      nombres: r.estudiante.nombre,
      totalClases: r.totalClases,
      presentes: r.presentes,
      ausentes: r.ausentes,
      tardanzas: r.tardanzas,
      licencias: r.licencias,
      pctAsistencia: r.pctAsistencia,
      estado: r.pctAsistencia >= 70 ? "Aprueba" : "Reprueba",
    }));

    return {
      data,
      meta: {
        total: data.length,
        periodoNombre,
        generadoEn: formatDateTime(new Date()),
        generadoPor: params.usuarioNombre ?? "Sistema",
      },
    };
  }

  static async obtenerCalificacionesFinales(params: {
    paraleloId: string;
    usuarioNombre?: string;
  }) {
    const { actividades, filas, notaMinAprobacion } =
      await ReporteRepository.findCalificacionesFinales(params);
    const data = filas.map((f, idx) => ({
      numero: idx + 1,
      ci: f.estudiante.ci ?? "",
      apellidoPaterno: f.estudiante.apellido,
      apellidoMaterno: f.estudiante.segundoApellido,
      nombres: f.estudiante.nombre,
      notasPorActividad: f.notasPorActividad,
      promedioPonderado: f.promedioPonderado,
      estado: f.aprobado ? "Aprobado" : "Reprobado",
      notaMinAprobacion,
    }));

    const columnasActividades = actividades.map((a) => ({
      id: a.id,
      titulo: a.titulo,
      pesoPct: a.pesoPct ? Number(a.pesoPct) : 0,
    }));

    return {
      data,
      columnasActividades,
      meta: {
        total: data.length,
        periodoNombre: "",
        generadoEn: formatDateTime(new Date()),
        generadoPor: params.usuarioNombre ?? "Sistema",
        notaMinAprobacion,
      },
    };
  }

  static async obtenerDocentesPorPeriodo(params: {
    periodoId: string;
    usuarioNombre?: string;
  }) {
    const raw = await ReporteRepository.findDocentesPorPeriodo(
      params.periodoId,
    );

    const data = raw.map((r, idx) => ({
      numero: idx + 1,
      ci: r.docente.ci,
      apellidoPaterno: r.docente.apellido,
      apellidoMaterno: r.docente.segundoApellido ?? "",
      nombres: r.docente.nombre,
      genero: r.docente.genero,
      especialidad: r.docente.especialidad ?? "",
      gradoAcademico: r.docente.gradoAcademico ?? "",
      telefono: r.docente.telefono,
      correo: r.docente.correo ?? "",
      cursosAsignados: r.cursos.join(", "),
      paralelos: r.paralelos.join(", "),
      totalEstudiantes: r.totalEstudiantes,
    }));

    return {
      data,
      meta: {
        total: data.length,
        periodoNombre: "",
        generadoEn: formatDateTime(new Date()),
        generadoPor: params.usuarioNombre ?? "Sistema",
      },
    };
  }

  static async obtenerResumenEjecutivo(params: {
    periodoId: string;
    usuarioNombre?: string;
  }) {
    const resultado = await ReporteRepository.findResumenEjecutivo(
      params.periodoId,
    );

    return {
      data: resultado,
      meta: {
        total: resultado.kpis.totalMatriculados,
        periodoNombre: resultado.periodo?.nombre ?? "",
        generadoEn: formatDateTime(new Date()),
        generadoPor: params.usuarioNombre ?? "Sistema",
      },
    };
  }
}
