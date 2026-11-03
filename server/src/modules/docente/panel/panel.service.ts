import { DocentePanelRepository } from "@/modules/docente/panel/panel.repository";
import {
  ParaleloInfo, HorarioInfo, HorarioAgrupado, EstudianteInfo, ParaleloDetalle,
  EstudianteResumenInfo, AsistenciaResumen, ActividadConCalificacion, DashboardInfo,
} from "@/modules/docente/panel/panel.entity";
import { PoliticaCalificacionInfo } from "@/modules/docente/calificaciones/calificaciones.entity";
import { db } from "@/config/db";

const DIA_ORDEN: Record<string, number> = {
  LUNES: 1, MARTES: 2, MIERCOLES: 3, JUEVES: 4, VIERNES: 5, SABADO: 6, DOMINGO: 7,
};

export class DocentePanelService {
  static async misParalelos(docenteId: string): Promise<ParaleloInfo[]> {
    const rows = await DocentePanelRepository.findParalelosByDocenteId(docenteId);

    return rows.map(
      (r: any) =>
        new ParaleloInfo({
          id: r.id,
          codigo: r.codigo,
          nombre: r.nombre,
          turno: r.turno,
          cursoId: r.cursoId,
          cursoNombre: r.cursos?.nombre,
          cursoCosto: r.cursos?.costo?.toString(),
          modalidadNombre: r.cursos?.modalidades?.nombre,
          programaNombre: r.cursos?.programas?.nombre,
          periodoNombre: r.cursos?.periodos_academicos?.nombre,
          fechaInicio: r.cursos?.fechaInicio?.toISOString() ?? null,
          fechaFin: r.cursos?.fechaFin?.toISOString() ?? null,
          estudiantesCount: r._count?.matriculas ?? 0,
        }),
    );
  }

  static async dashboard(docenteId: string): Promise<DashboardInfo> {
    const paralelos = await DocentePanelRepository.findParalelosByDocenteId(docenteId);

    const paralelosData = paralelos.map((r: any) => ({
      id: r.id,
      nombre: r.nombre,
      codigo: r.codigo,
      turno: r.turno,
      cursoNombre: r.cursos?.nombre || "",
      modalidadNombre: r.cursos?.modalidades?.nombre || "",
      programaNombre: r.cursos?.programas?.nombre || "",
      periodoNombre: r.cursos?.periodos_academicos?.nombre || "",
      estudiantesCount: r._count?.matriculas ?? 0,
    }));

    const estudiantesCount = paralelosData.reduce((s: number, p: any) => s + p.estudiantesCount, 0);

    const ahora = new Date();
    const actividadesRows = await DocentePanelRepository.findActividadesByDocenteId(docenteId);

    const proximasActividades = actividadesRows
      .filter((a: any) => a.fechaEntrega && new Date(a.fechaEntrega) >= ahora)
      .sort((a: any, b: any) => new Date(a.fechaEntrega).getTime() - new Date(b.fechaEntrega).getTime())
      .slice(0, 10)
      .map((a: any) => ({
        id: a.id,
        titulo: a.titulo,
        tipo: a.tipo,
        fechaEntrega: a.fechaEntrega.toISOString(),
        paraleloNombre: a.paralelos?.nombre || "",
        paraleloId: a.paraleloId,
      }));

    const totalActividades = actividadesRows.length;
    const totalActividadesPublicadas = actividadesRows.filter((a: any) => a.publicada).length;

    const tipoCount = new Map<string, number>();
    for (const a of actividadesRows) {
      tipoCount.set(a.tipo, (tipoCount.get(a.tipo) || 0) + 1);
    }
    const actividadCountPorTipo = Array.from(tipoCount.entries()).map(([tipo, count]) => ({ tipo, count }));

    const DIAS: Record<string, string> = {
      SUNDAY: "DOMINGO", MONDAY: "LUNES", TUESDAY: "MARTES", WEDNESDAY: "MIERCOLES",
      THURSDAY: "JUEVES", FRIDAY: "VIERNES", SATURDAY: "SABADO",
    };
    const hoyNombre = DIAS[ahora.toLocaleDateString("en-US", { weekday: "long" }).toUpperCase()] || "";
    const horarioRows = await DocentePanelRepository.findHorariosByDocenteId(docenteId);
    let horarioHoy = horarioRows
      .filter((h: any) => h.diaSemana === hoyNombre)
      .map((h: any) => ({
        horaInicio: h.horaInicio,
        horaFin: h.horaFin,
        aulaNombre: h.aulas?.nombre || "",
        aulaCodigo: h.aulas?.codigo || "",
        paraleloNombre: h.paralelos?.nombre || "",
        cursoNombre: h.paralelos?.cursos?.nombre || "",
      }))
      .sort((a: any, b: any) => a.horaInicio.localeCompare(b.horaInicio));

    const periodoVigente = await db.periodos_academicos.findFirst({
      where: { esActual: true },
      select: { fechaInicio: true, fechaFin: true },
    });
    if (periodoVigente) {
      const hoy = new Date();
      hoy.setHours(0, 0, 0, 0);
      const ini = new Date(periodoVigente.fechaInicio);
      ini.setHours(0, 0, 0, 0);
      const fin = periodoVigente.fechaFin
        ? new Date(periodoVigente.fechaFin)
        : null;
      if (fin) fin.setHours(0, 0, 0, 0);
      if (hoy < ini || (fin && hoy > fin)) horarioHoy = [];
    }

    return new DashboardInfo({
      paralelosCount: paralelosData.length,
      estudiantesCount,
      paralelos: paralelosData,
      proximasActividades,
      horarioHoy,
      totalActividades,
      totalActividadesPublicadas,
      actividadCountPorTipo,
    });
  }

  static async miHorario(docenteId: string): Promise<HorarioAgrupado[]> {
    const rows = await DocentePanelRepository.findHorariosByDocenteId(docenteId);

    const horarios = rows.map(
      (h: any) =>
        new HorarioInfo({
          id: h.id,
          diaSemana: h.diaSemana,
          horaInicio: h.horaInicio,
          horaFin: h.horaFin,
          aulaId: h.aulaId,
          aulaNombre: h.aulas?.nombre,
          aulaCodigo: h.aulas?.codigo,
          paraleloId: h.paraleloId,
          paraleloNombre: h.paralelos?.nombre,
          paraleloCodigo: h.paralelos?.codigo,
          cursoId: h.paralelos?.cursoId,
          cursoNombre: h.paralelos?.cursos?.nombre || "",
        }),
    );

    const agrupados = new Map<string, HorarioInfo[]>();
    for (const h of horarios) {
      const dia = h.diaSemana;
      if (!agrupados.has(dia)) agrupados.set(dia, []);
      agrupados.get(dia)!.push(h);
    }

    return Array.from(agrupados.entries())
      .map(
        ([diaSemana, list]) =>
          new HorarioAgrupado({
            diaSemana,
            horarios: list.sort((a, b) =>
              a.horaInicio.localeCompare(b.horaInicio),
            ),
          }),
      )
      .sort(
        (a, b) =>
          (DIA_ORDEN[a.diaSemana] ?? 99) - (DIA_ORDEN[b.diaSemana] ?? 99),
      );
  }

  private static assertGestionActual(paralelo: any) {
    if (!paralelo?.cursos?.periodos_academicos?.esActual) {
      throw new Error("Este paralelo no pertenece a la gestión actual");
    }
  }

  static async estudiantesDeParalelo(
    paraleloId: string,
    docenteId: string,
  ): Promise<ParaleloDetalle> {
    const paralelo = await DocentePanelRepository.findParaleloById(paraleloId);
    if (!paralelo) throw new Error("Paralelo no encontrado");
    if (paralelo.docenteId !== docenteId) {
      throw new Error("No tienes acceso a este paralelo");
    }
    this.assertGestionActual(paralelo);

    const rows = await DocentePanelRepository.findEstudiantesByParaleloId(paraleloId);
    const horarioRows = await DocentePanelRepository.findHorariosByParaleloId(paraleloId);

    const estudiantes = rows.map(
      (r: any) =>
        new EstudianteInfo({
          id: r.estudiantes.id,
          nombre: r.estudiantes.nombre,
          apellido: r.estudiantes.apellido,
          segundoApellido: r.estudiantes.segundoApellido,
          ci: r.estudiantes.ci,
          correo: r.estudiantes.correo,
          telefono: r.estudiantes.telefono,
          imagen: r.estudiantes.imagen,
          matriculaId: r.id,
          fechaMatricula: r.fechaMatricula,
        }),
    );

    const horarios = horarioRows.map(
      (h: any) =>
        new HorarioInfo({
          id: h.id,
          diaSemana: h.diaSemana,
          horaInicio: h.horaInicio,
          horaFin: h.horaFin,
          aulaId: h.aulaId,
          aulaNombre: h.aulas?.nombre,
          aulaCodigo: h.aulas?.codigo,
          paraleloId,
          paraleloNombre: paralelo.nombre,
          paraleloCodigo: paralelo.codigo,
          cursoId: paralelo.cursoId,
          cursoNombre: paralelo.cursos?.nombre || "",
        }),
    );

    return new ParaleloDetalle({
      paraleloId: paralelo.id,
      paraleloNombre: paralelo.nombre,
      paraleloCodigo: paralelo.codigo,
      turno: paralelo.turno,
      cursoId: paralelo.cursoId,
      cursoNombre: paralelo.cursos?.nombre || "",
      cursoCosto: paralelo.cursos?.costo?.toString() || "0",
      modalidadNombre: paralelo.cursos?.modalidades?.nombre || "",
      programaNombre: paralelo.cursos?.programas?.nombre || "",
      periodoNombre: paralelo.cursos?.periodos_academicos?.nombre || "",
      horarios,
      estudiantes,
      estudiantesCount: estudiantes.length,
    });
  }

  static async resumenEstudiante(paraleloId: string, estudianteId: string, docenteId: string): Promise<EstudianteResumenInfo> {
    const paralelo = await DocentePanelRepository.findParaleloById(paraleloId);
    if (!paralelo) throw new Error("Paralelo no encontrado");
    if (paralelo.docenteId !== docenteId) throw new Error("No tienes acceso a este paralelo");
    this.assertGestionActual(paralelo);

    const estudiante = await db.estudiantes.findUnique({ where: { id: estudianteId } });
    if (!estudiante) throw new Error("Estudiante no encontrado");

    const politicasRow = await db.politicas_calificacion.findUnique({ where: { cursoId: paralelo.cursoId } });

    const asistencias = await db.asistencias.findMany({
      where: { paraleloId, estudianteId },
      orderBy: { fecha: "desc" },
    });

    const actividades = await db.actividades.findMany({
      where: { paraleloId, estado: true },
      orderBy: { creadoEn: "asc" },
    });

    const calificaciones = await db.calificaciones.findMany({
      where: {
        estudianteId,
        actividadId: { in: actividades.map((a) => a.id) },
      },
    });

    const califMap = new Map(calificaciones.map((c) => [c.actividadId, c]));

    const actividadesConCalif = actividades.map(
      (a) =>
        new ActividadConCalificacion({
          actividadId: a.id,
          titulo: a.titulo,
          tipo: a.tipo,
          pesoPct: a.pesoPct ? Number(a.pesoPct) : null,
          fechaEntrega: a.fechaEntrega?.toISOString() || null,
          publicada: a.publicada,
          puntaje: califMap.has(a.id) ? Number(califMap.get(a.id)!.puntaje) : 0,
          retroalimentacion: califMap.get(a.id)?.retroalimentacion || null,
        }),
    );

    const asistenciasResumen = asistencias.map(
      (r) =>
        new AsistenciaResumen({
          id: r.id,
          fecha: r.fecha.toISOString().split("T")[0],
          estadoAsistencia: r.estadoAsistencia,
          entradaEn: r.entradaEn?.toISOString() || null,
          salidaEn: r.salidaEn?.toISOString() || null,
          justificacion: r.justificacion,
        }),
    );

    const presentes = asistencias.filter((a) => a.estadoAsistencia === "PRESENTE").length;
    const justificados = asistencias.filter((a) => a.estadoAsistencia === "LICENCIA").length;
    const ausentes = asistencias.filter((a) => a.estadoAsistencia === "AUSENTE" || a.estadoAsistencia === "TARDE").length;
    const totalAsistencias = asistencias.length;
    const pctAsistencia = totalAsistencias > 0 ? Math.round(((presentes + justificados) / totalAsistencias) * 100) : 0;

    const notas = actividadesConCalif.filter((a) => a.puntaje > 0);
    const promedioGeneral = notas.length > 0
      ? Math.round((notas.reduce((s, a) => s + a.puntaje, 0) / notas.length) * 10) / 10
      : 0;

    const puntajeMin = politicasRow ? Number(politicasRow.puntajeMinAprobacion) : 51;
    const asistenciaMin = politicasRow ? Number(politicasRow.asistenciaMinPct) : 70;

    const pasaNota = promedioGeneral >= puntajeMin;
    const pasaAsistencia = pctAsistencia >= asistenciaMin;

    let estadoGeneral: string;
    if (actividadesConCalif.length === 0) {
      estadoGeneral = "SIN DATOS";
    } else if (pasaNota && pasaAsistencia) {
      estadoGeneral = "APROBADO";
    } else if (!pasaNota && !pasaAsistencia) {
      estadoGeneral = "REPROBADO";
    } else {
      estadoGeneral = "EN RIESGO";
    }

    const politicas = politicasRow
      ? new PoliticaCalificacionInfo({
          puntajeMinAprobacion: Number(politicasRow.puntajeMinAprobacion),
          asistenciaMinPct: Number(politicasRow.asistenciaMinPct),
        })
      : null;

    return new EstudianteResumenInfo({
      estudiante: new EstudianteInfo({
        id: estudiante.id,
        nombre: estudiante.nombre,
        apellido: estudiante.apellido,
        segundoApellido: estudiante.segundoApellido,
        ci: estudiante.ci,
        correo: estudiante.correo,
        telefono: estudiante.telefono,
        imagen: estudiante.imagen,
        matriculaId: "",
        fechaMatricula: new Date(),
      }),
      asistencias: {
        registros: asistenciasResumen,
        presentes,
        ausentes,
        justificados,
        total: totalAsistencias,
        pctAsistencia,
      },
      calificaciones: {
        actividades: actividadesConCalif,
        promedio: promedioGeneral,
        totalActividades: actividades.length,
      },
      politicas,
      kpis: {
        asistenciaPct: pctAsistencia,
        promedioGeneral,
        estadoGeneral,
        actividadesCompletadas: notas.length,
        actividadesEnTotal: actividades.length,
      },
    });
  }
}
