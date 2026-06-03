import { AsistenciaRepository } from "@/modules/docente-panel/docentePanelAsistencia.repository";
import {
  AsistenciaInfo,
  DiaClaseInfo,
} from "@/modules/docente-panel/docentePanelAsistencia.entity";
import type { AsistenciasBatchDto } from "@/modules/docente-panel/docentePanelAsistencia.dto";
import { formatDateTime } from "@/utils/date";

const DIA_MAP: Record<string, string> = {
  "0": "DOMINGO",
  "1": "LUNES",
  "2": "MARTES",
  "3": "MIERCOLES",
  "4": "JUEVES",
  "5": "VIERNES",
  "6": "SABADO",
};

export class AsistenciaService {
  static async validarDiaClase(
    paraleloId: string,
    fecha: string,
  ): Promise<void> {
    const date = new Date(fecha + "T00:00:00");
    const diaSemana = DIA_MAP[date.getDay()];
    if (!diaSemana) throw new Error("Fecha inválida");

    const horarios =
      await AsistenciaRepository.findHorariosByParalelo(paraleloId);
    if (horarios.length === 0)
      throw new Error("Este paralelo no tiene horarios asignados");

    const tieneClase = horarios.some((h: any) => h.diaSemana === diaSemana);
    if (!tieneClase) {
      throw new Error(
        `No hay clases programadas para ${diaSemana.toLowerCase()} en este paralelo`,
      );
    }
  }

  static async obtenerDiasClase(paraleloId: string): Promise<DiaClaseInfo[]> {
    const horarios =
      await AsistenciaRepository.findHorariosByParalelo(paraleloId);
    return horarios.map(
      (h: any) =>
        new DiaClaseInfo({
          diaSemana: h.diaSemana,
          horaInicio: h.horaInicio,
          horaFin: h.horaFin,
        }),
    );
  }

  static async listarAsistencias(
    paraleloId: string,
    fecha: string,
    docenteId: string,
  ): Promise<AsistenciaInfo[]> {
    await this.validarDiaClase(paraleloId, fecha);

    const existing = await AsistenciaRepository.findMany({
      where: { paraleloId, fecha: new Date(fecha + "T00:00:00") },
      include: {
        estudiantes: {
          select: {
            id: true,
            nombre: true,
            apellido: true,
            segundoApellido: true,
            imagen: true,
          },
        },
      },
    });

    if (existing.length > 0) {
      return existing.map(
        (r: any) =>
          new AsistenciaInfo({
            id: r.id,
            estudianteId: r.estudianteId,
            estudianteNombre:
              `${r.estudiantes?.apellido || ""} ${r.estudiantes?.segundoApellido || ""} ${r.estudiantes?.nombre || ""}`.trim(),
            estudiantePaterno: r.estudiantes?.apellido || "",
            estudianteMaterno: r.estudiantes?.segundoApellido || "",
            estudianteNombres: r.estudiantes?.nombre || "",
            estudianteImagen: r.estudiantes?.imagen,
            fecha: formatDateTime(r.fecha),
            estadoAsistencia: r.estadoAsistencia,
            entradaEn: r.entradaEn ? formatDateTime(r.entradaEn) : null,
            salidaEn: r.salidaEn ? formatDateTime(r.salidaEn) : null,
            justificacion: r.justificacion,
          }),
      );
    }

    const matriculas =
      await AsistenciaRepository.findEstudiantesByParalelo(paraleloId);
    return matriculas.map(
      (m: any) =>
        new AsistenciaInfo({
          id: "",
          estudianteId: m.estudiantes.id,
          estudianteNombre:
            `${m.estudiantes.apellido || ""} ${m.estudiantes.segundoApellido || ""} ${m.estudiantes.nombre || ""}`.trim(),
          estudiantePaterno: m.estudiantes.apellido || "",
          estudianteMaterno: m.estudiantes.segundoApellido || "",
          estudianteNombres: m.estudiantes.nombre || "",
          estudianteImagen: m.estudiantes.imagen,
          fecha,
          estadoAsistencia: "",
          entradaEn: null,
          salidaEn: null,
          justificacion: null,
        }),
    );
  }

  static async guardarAsistencias(
    paraleloId: string,
    data: AsistenciasBatchDto,
    docenteId: string,
  ) {
    await this.validarDiaClase(paraleloId, data.fecha);

    const fechaDate = new Date(data.fecha + "T00:00:00");

    for (const registro of data.registros) {
      await AsistenciaRepository.upsert({
        where: {
          estudianteId_paraleloId_fecha: {
            estudianteId: registro.estudianteId,
            paraleloId,
            fecha: fechaDate,
          },
        },
        create: {
          estudianteId: registro.estudianteId,
          paraleloId,
          fecha: fechaDate,
          estadoAsistencia: registro.estadoAsistencia as any,
          justificacion: registro.justificacion,
          actualizadoEn: new Date(),
        },
        update: {
          estadoAsistencia: registro.estadoAsistencia as any,
          justificacion: registro.justificacion,
          actualizadoEn: new Date(),
        },
      });
    }

    return { success: true, message: "Asistencias guardadas correctamente" };
  }
}
