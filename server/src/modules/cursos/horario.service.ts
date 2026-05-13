import { db } from "@/config/db";
import { HorarioBody } from "@/modules/cursos/horario.dto";

const prisma = db as any;

const DIA_ORDEN: Record<string, number> = {
  LUNES: 1,
  MARTES: 2,
  MIERCOLES: 3,
  JUEVES: 4,
  VIERNES: 5,
  SABADO: 6,
};

export class HorarioService {
  static async verificarSolapamiento(
    aulaId: string,
    diaSemana: string,
    horaInicio: string,
    horaFin: string,
    excluirHorarioId?: string,
  ) {
    const conflicto: any[] = await prisma.$queryRaw`
      SELECT
        hc.id,
        hc."horaInicio",
        hc."horaFin",
        a.nombre AS "nombreAula",
        c.nombre AS "nombreCurso",
        c.paralelo
      FROM horarios_curso hc
      JOIN aulas  a ON a.id = hc."aulaId"
      JOIN cursos c ON c.id = hc."cursoId"
      WHERE hc."aulaId"   = ${aulaId}::uuid
        AND hc."diaSemana" = ${diaSemana}::"DiaSemana"
        AND ${horaInicio}  < hc."horaFin"
        AND ${horaFin}     > hc."horaInicio"
        AND c.estado       = true
        AND (${excluirHorarioId ?? null}::uuid IS NULL OR hc.id <> ${excluirHorarioId ?? null}::uuid)
      LIMIT 1
    `;
    return conflicto.length > 0 ? conflicto[0] : null;
  }

  static async listarPorCurso(cursoId: string) {
    const horarios = await prisma.horarios_curso.findMany({
      where: { cursoId },
      include: {
        aulas: {
          select: { id: true, codigo: true, nombre: true, capacidad: true },
        },
      },
      orderBy: [{ diaSemana: "asc" }, { horaInicio: "asc" }],
    });

    return horarios
      .sort((a: any, b: any) => {
        const da = DIA_ORDEN[a.diaSemana] ?? 99;
        const db2 = DIA_ORDEN[b.diaSemana] ?? 99;
        if (da !== db2) return da - db2;
        return a.horaInicio.localeCompare(b.horaInicio);
      })
      .map((h: any) => ({ ...h, aula: h.aulas }));
  }

  static async crear(cursoId: string, data: HorarioBody, userId?: string) {
    const aula = await prisma.aulas.findFirst({
      where: { id: data.aulaId, estado: true, eliminadoEn: null },
    });
    if (!aula) throw new Error("El aula no existe o está inactiva");

    const conflicto = await this.verificarSolapamiento(
      data.aulaId,
      data.diaSemana,
      data.horaInicio,
      data.horaFin,
    );
    if (conflicto) {
      const err: any = new Error("Conflicto de horario en el aula");
      err.status = 409;
      err.detalle = {
        aulaId: data.aulaId,
        nombreAula: conflicto.nombreAula,
        cursoConflicto: `${conflicto.nombreCurso} ${conflicto.paralelo}`,
        diaConflicto: data.diaSemana,
        horaInicioConflicto: conflicto.horaInicio,
        horaFinConflicto: conflicto.horaFin,
      };
      throw err;
    }

    const horario = await prisma.horarios_curso.create({
      data: {
        cursoId,
        aulaId: data.aulaId,
        diaSemana: data.diaSemana,
        horaInicio: data.horaInicio,
        horaFin: data.horaFin,
      },
      include: {
        aulas: {
          select: { id: true, codigo: true, nombre: true, capacidad: true },
        },
      },
    });

    await this.registrarAuditoria("CREATE", cursoId, horario.id, data, userId);
    return { ...horario, aula: horario.aulas };
  }

  static async actualizar(
    cursoId: string,
    horarioId: string,
    data: HorarioBody,
    userId?: string,
  ) {
    const existing = await prisma.horarios_curso.findFirst({
      where: { id: horarioId, cursoId },
    });
    if (!existing) throw new Error("Horario no encontrado en este curso");

    const aula = await prisma.aulas.findFirst({
      where: { id: data.aulaId, estado: true, eliminadoEn: null },
    });
    if (!aula) throw new Error("El aula no existe o está inactiva");

    const conflicto = await this.verificarSolapamiento(
      data.aulaId,
      data.diaSemana,
      data.horaInicio,
      data.horaFin,
      horarioId,
    );
    if (conflicto) {
      const err: any = new Error("Conflicto de horario en el aula");
      err.status = 409;
      err.detalle = {
        aulaId: data.aulaId,
        nombreAula: conflicto.nombreAula,
        cursoConflicto: `${conflicto.nombreCurso} ${conflicto.paralelo}`,
        diaConflicto: data.diaSemana,
        horaInicioConflicto: conflicto.horaInicio,
        horaFinConflicto: conflicto.horaFin,
      };
      throw err;
    }

    const horario = await prisma.horarios_curso.update({
      where: { id: horarioId },
      data: {
        aulaId: data.aulaId,
        diaSemana: data.diaSemana,
        horaInicio: data.horaInicio,
        horaFin: data.horaFin,
      },
      include: {
        aulas: {
          select: { id: true, codigo: true, nombre: true, capacidad: true },
        },
      },
    });

    await this.registrarAuditoria("UPDATE", cursoId, horarioId, data, userId);
    return { ...horario, aula: horario.aulas };
  }

  static async eliminar(cursoId: string, horarioId: string, userId?: string) {
    const existing = await prisma.horarios_curso.findFirst({
      where: { id: horarioId, cursoId },
    });
    if (!existing) throw new Error("Horario no encontrado en este curso");

    await prisma.horarios_curso.delete({ where: { id: horarioId } });
    await this.registrarAuditoria("DELETE", cursoId, horarioId, {}, userId);
    return { deleted: true };
  }

  static async disponibilidadAulas(params: {
    diaSemana: string;
    horaInicio: string;
    horaFin: string;
    horarioId?: string;
    cursoId?: string;
  }) {
    const { diaSemana, horaInicio, horaFin, horarioId } = params;

    const todasAulas = await prisma.aulas.findMany({
      where: { estado: true, eliminadoEn: null },
      select: {
        id: true,
        codigo: true,
        nombre: true,
        capacidad: true,
        ubicacion: true,
      },
      orderBy: { nombre: "asc" },
    });

    const ocupadas: any[] = await prisma.$queryRaw`
      SELECT
        hc."aulaId",
        hc."horaInicio",
        hc."horaFin",
        c.nombre AS "nombreCurso",
        c.paralelo,
        d.nombre AS "docenteNombre",
        d.apellido AS "docenteApellido"
      FROM horarios_curso hc
      JOIN cursos  c ON c.id = hc."cursoId" AND c.estado = true
      JOIN docentes d ON d.id = c."docenteId"
      WHERE hc."diaSemana" = ${diaSemana}::"DiaSemana"
        AND ${horaInicio}  < hc."horaFin"
        AND ${horaFin}     > hc."horaInicio"
        AND (${horarioId ?? null}::uuid IS NULL OR hc.id <> ${horarioId ?? null}::uuid)
      LIMIT 200
    `;
    const ocupadasMap = new Map<string, any>();
    for (const o of ocupadas) {
      ocupadasMap.set(o.aulaId, o);
    }
    return todasAulas.map((aula: any) => {
      const ocupacion = ocupadasMap.get(aula.id);
      return {
        ...aula,
        disponible: !ocupacion,
        cursoOcupante: ocupacion
          ? {
              nombre: ocupacion.nombreCurso,
              paralelo: ocupacion.paralelo,
              docente: `${ocupacion.docenteNombre} ${ocupacion.docenteApellido}`,
              horaInicio: ocupacion.horaInicio,
              horaFin: ocupacion.horaFin,
            }
          : null,
      };
    });
  }

  private static async registrarAuditoria(
    accion: string,
    cursoId: string,
    horarioId: string,
    carga: any,
    userId?: string,
  ) {
    try {
      await prisma.eventos_auditoria.create({
        data: {
          usuarioId: userId ?? null,
          metodo:
            accion === "DELETE"
              ? "DELETE"
              : accion === "CREATE"
                ? "POST"
                : "PUT",
          ruta: `/cursos/${cursoId}/horarios`,
          accion: `${accion}_HORARIO`,
          carga,
        },
      });
    } catch {}
  }
}
