import { CalificacionRepository } from "@/modules/docente-panel/docentePanelCalificacion.repository";
import {
  CalificacionInfo,
  PoliticaCalificacionInfo,
} from "@/modules/docente-panel/docentePanelCalificacion.entity";
import type {
  CalificacionesBatchDto,
  PoliticasUpdateDto,
} from "@/modules/docente-panel/docentePanelCalificacion.dto";
import { db } from "@/config/db";

export class CalificacionService {
  static async listarPorActividad(
    actividadId: string,
    docenteId: string,
  ): Promise<CalificacionInfo[]> {
    const actividad =
      await CalificacionRepository.findActividadById(actividadId);
    if (!actividad) throw new Error("Actividad no encontrada");
    if (actividad.paralelos?.docenteId !== docenteId)
      throw new Error("No tienes acceso a esta actividad");

    const existing = await CalificacionRepository.findMany({
      where: { actividadId },
      include: {
        estudiantes: {
          select: {
            id: true,
            nombre: true,
            apellido: true,
            segundoApellido: true,
          },
        },
      },
      orderBy: [
        { estudiantes: { apellido: "asc" } },
        { estudiantes: { nombre: "asc" } },
      ],
    });

    if (existing.length > 0) {
      return existing.map(
        (r: any) =>
          new CalificacionInfo({
            id: r.id,
            actividadId: r.actividadId,
            estudianteId: r.estudianteId,
            estudianteNombre:
              `${r.estudiantes?.apellido || ""} ${r.estudiantes?.nombre || ""}`.trim(),
            estudianteApellido: r.estudiantes?.segundoApellido || "",
            puntaje: Number(r.puntaje),
            retroalimentacion: r.retroalimentacion,
            publicada: r.publicada,
          }),
      );
    }

    const matriculas = await CalificacionRepository.findEstudiantesByParalelo(
      actividad.paralelos!.id,
    );
    return matriculas.map(
      (m: any) =>
        new CalificacionInfo({
          id: "",
          actividadId,
          estudianteId: m.estudiantes.id,
          estudianteNombre:
            `${m.estudiantes.apellido || ""} ${m.estudiantes.nombre || ""}`.trim(),
          estudianteApellido: m.estudiantes.segundoApellido || "",
          puntaje: 0,
          retroalimentacion: null,
          publicada: false,
        }),
    );
  }

  static async guardarCalificaciones(
    actividadId: string,
    data: CalificacionesBatchDto,
    docenteId: string,
  ) {
    const actividad =
      await CalificacionRepository.findActividadById(actividadId);
    if (!actividad) throw new Error("Actividad no encontrada");
    if (actividad.paralelos?.docenteId !== docenteId)
      throw new Error("No tienes acceso a esta actividad");

    for (const registro of data.registros) {
      await CalificacionRepository.upsert({
        where: {
          actividadId_estudianteId: {
            actividadId,
            estudianteId: registro.estudianteId,
          },
        },
        create: {
          actividadId,
          estudianteId: registro.estudianteId,
          puntaje: registro.puntaje,
          retroalimentacion: registro.retroalimentacion,
          actualizadoEn: new Date(),
        },
        update: {
          puntaje: registro.puntaje,
          retroalimentacion: registro.retroalimentacion,
          actualizadoEn: new Date(),
        },
      });
    }

    return { success: true, message: "Calificaciones guardadas correctamente" };
  }

  static async obtenerPoliticas(
    paraleloId: string,
    docenteId: string,
  ): Promise<PoliticaCalificacionInfo | null> {
    const paralelo = await db.paralelos.findUnique({
      where: { id: paraleloId },
      select: { cursoId: true, docenteId: true },
    });
    if (!paralelo) return null;
    if (paralelo.docenteId !== docenteId) throw new Error("No tienes acceso a este paralelo");

    const politicas = await CalificacionRepository.findPoliticasByCursoId(
      paralelo.cursoId,
    );
    if (!politicas) return null;

    return new PoliticaCalificacionInfo({
      puntajeMinAprobacion: Number(politicas.puntajeMinAprobacion),
      asistenciaMinPct: Number(politicas.asistenciaMinPct),
    });
  }

  static async actualizarPoliticas(
    paraleloId: string,
    data: PoliticasUpdateDto,
    docenteId: string,
  ): Promise<PoliticaCalificacionInfo> {
    const paralelo = await db.paralelos.findUnique({
      where: { id: paraleloId },
      select: { cursoId: true, docenteId: true },
    });
    if (!paralelo) throw new Error("Paralelo no encontrado");
    if (paralelo.docenteId !== docenteId) throw new Error("No tienes acceso a este paralelo");

    const now = new Date();
    const politicas = await db.politicas_calificacion.upsert({
      where: { cursoId: paralelo.cursoId },
      create: {
        cursoId: paralelo.cursoId,
        puntajeMinAprobacion: data.puntajeMinAprobacion,
        asistenciaMinPct: data.asistenciaMinPct,
        creadoEn: now,
        actualizadoEn: now,
      },
      update: {
        puntajeMinAprobacion: data.puntajeMinAprobacion,
        asistenciaMinPct: data.asistenciaMinPct,
        actualizadoEn: new Date(),
      },
    });

    return new PoliticaCalificacionInfo({
      puntajeMinAprobacion: Number(politicas.puntajeMinAprobacion),
      asistenciaMinPct: Number(politicas.asistenciaMinPct),
    });
  }

  static async publicar(actividadId: string, docenteId: string) {
    const actividad =
      await CalificacionRepository.findActividadById(actividadId);
    if (!actividad) throw new Error("Actividad no encontrada");
    if (actividad.paralelos?.docenteId !== docenteId)
      throw new Error("No tienes acceso a esta actividad");

    await db.calificaciones.updateMany({
      where: { actividadId },
      data: { publicada: true },
    });

    const updated = await db.actividades.update({
      where: { id: actividadId },
      data: { publicada: true },
    });

    return updated;
  }
}
