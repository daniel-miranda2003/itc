import { db } from "@/config/db";
import { HorarioBody } from "@/modules/horarios/horario.dto";
import { formatDate, formatDateTime } from "@/utils/date";

const DIA_ORDEN: Record<string, number> = {
  LUNES: 1,
  MARTES: 2,
  MIERCOLES: 3,
  JUEVES: 4,
  VIERNES: 5,
  SABADO: 6,
};

const serializeHorario = (h: any) => ({
  ...h,
  aula: h.aulas ?? h.aula,
  aulas: undefined,
  creadoEn: formatDateTime(h.creadoEn),
  actualizadoEn: formatDateTime(h.actualizadoEn),
});

interface HorarioConflicto {
  id: string;
  horaInicio: string;
  horaFin: string;
  nombreAula: string;
  nombreCurso: string;
  paraleloNombre: string;
}

interface AulaOcupada {
  aulaId: string;
  horaInicio: string;
  horaFin: string;
  nombreCurso: string;
  paraleloNombre: string;
  docenteNombre: string;
  docenteApellido: string;
}

export class HorarioService {
  static async verificarSolapamiento(
    aulaId: string,
    diaSemana: string,
    horaInicio: string,
    horaFin: string,
    excluirHorarioId?: string,
  ) {
    const conflicto = await db.$queryRaw<HorarioConflicto[]>`
      SELECT
        hc.id,
        hc."horaInicio",
        hc."horaFin",
        a.nombre AS "nombreAula",
        c.nombre AS "nombreCurso",
        p.nombre AS "paraleloNombre"
      FROM horarios_curso hc
      JOIN aulas  a ON a.id = hc."aulaId"
      JOIN paralelos p ON p.id = hc."paraleloId"
      JOIN cursos c ON c.id = p."cursoId"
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

  static async listarPorCurso(paraleloId: string) {
    const horarios = await db.horarios_curso.findMany({
      where: { paraleloId },
      include: {
        aulas: {
          select: { id: true, codigo: true, nombre: true, capacidad: true },
        },
      },
      orderBy: [{ diaSemana: "asc" }, { horaInicio: "asc" }],
    });

    return horarios
      .sort((a, b) => {
        const da = DIA_ORDEN[a.diaSemana] ?? 99;
        const db2 = DIA_ORDEN[b.diaSemana] ?? 99;
        if (da !== db2) return da - db2;
        return a.horaInicio.localeCompare(b.horaInicio);
      })
      .map(serializeHorario);
  }

  static async crear(paraleloId: string, data: HorarioBody, userId?: string) {
    const aula = await db.aulas.findFirst({
      where: { id: data.aulaId, estado: true },
    });
    if (!aula) throw new Error("El aula no existe o está inactiva");

    const conflicto = await this.verificarSolapamiento(
      data.aulaId,
      data.diaSemana,
      data.horaInicio,
      data.horaFin,
    );
    if (conflicto) {
      const err = new Error("Conflicto de horario en el aula") as any;
      err.status = 409;
      err.detalle = {
        aulaId: data.aulaId,
        nombreAula: conflicto.nombreAula,
        cursoConflicto: `${conflicto.nombreCurso} ${conflicto.paraleloNombre}`,
        diaConflicto: data.diaSemana,
        horaInicioConflicto: conflicto.horaInicio,
        horaFinConflicto: conflicto.horaFin,
      };
      throw err;
    }
    const conflictoDocente = await db.$queryRaw<
      { id: string; nombreCurso: string; paraleloNombre: string }[]
    >`
      SELECT hc.id, c.nombre AS "nombreCurso", p.nombre AS "paraleloNombre"
      FROM horarios_curso hc
      JOIN paralelos p ON p.id = hc."paraleloId"
      JOIN cursos c ON c.id = p."cursoId" AND c.estado = true
      WHERE p."docenteId" = (SELECT "docenteId" FROM paralelos WHERE id = ${paraleloId}::uuid LIMIT 1)
        AND hc."diaSemana" = ${data.diaSemana}::"DiaSemana"
        AND ${data.horaInicio} < hc."horaFin"
        AND ${data.horaFin} > hc."horaInicio"
        AND p.id <> ${paraleloId}::uuid
      LIMIT 1
    `;
    if (conflictoDocente.length > 0) {
      const cd = conflictoDocente[0];
      const err = new Error(
        `El docente ya tiene clase en este horario: ${cd.nombreCurso} - ${cd.paraleloNombre}`,
      ) as any;
      err.status = 409;
      err.detalle = {
        tipo: "DOCENTE",
        cursoConflicto: `${cd.nombreCurso} ${cd.paraleloNombre}`,
        diaConflicto: data.diaSemana,
        horaInicioConflicto: data.horaInicio,
        horaFinConflicto: data.horaFin,
      };
      throw err;
    }

    const horario = await db.horarios_curso.create({
      data: {
        paraleloId: paraleloId,
        aulaId: data.aulaId,
        diaSemana: data.diaSemana as any,
        horaInicio: data.horaInicio,
        horaFin: data.horaFin,
        actualizadoEn: new Date(),
      },
      include: {
        aulas: {
          select: { id: true, codigo: true, nombre: true, capacidad: true },
        },
      },
    });
    await this.registrarAuditoria(
      "CREATE",
      paraleloId,
      horario.id,
      data,
      userId,
    );
    return serializeHorario(horario);
  }

  static async actualizar(
    paraleloId: string,
    horarioId: string,
    data: HorarioBody,
    userId?: string,
  ) {
    const existing = await db.horarios_curso.findFirst({
      where: { id: horarioId, paraleloId },
    });
    if (!existing) throw new Error("Horario no encontrado en este paralelo");

    const aula = await db.aulas.findFirst({
      where: { id: data.aulaId, estado: true },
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
      const err = new Error("Conflicto de horario en el aula") as any;
      err.status = 409;
      err.detalle = {
        aulaId: data.aulaId,
        nombreAula: conflicto.nombreAula,
        cursoConflicto: `${conflicto.nombreCurso} ${conflicto.paraleloNombre}`,
        diaConflicto: data.diaSemana,
        horaInicioConflicto: conflicto.horaInicio,
        horaFinConflicto: conflicto.horaFin,
      };
      throw err;
    }

    const horario = await db.horarios_curso.update({
      where: { id: horarioId },
      data: {
        aulaId: data.aulaId,
        diaSemana: data.diaSemana as any,
        horaInicio: data.horaInicio,
        horaFin: data.horaFin,
        actualizadoEn: new Date(),
      },
      include: {
        aulas: {
          select: { id: true, codigo: true, nombre: true, capacidad: true },
        },
      },
    });

    await this.registrarAuditoria(
      "UPDATE",
      paraleloId,
      horarioId,
      data,
      userId,
    );
    return serializeHorario(horario);
  }

  static async eliminar(
    paraleloId: string,
    horarioId: string,
    userId?: string,
  ) {
    const existing = await db.horarios_curso.findFirst({
      where: { id: horarioId, paraleloId },
    });
    if (!existing) throw new Error("Horario no encontrado en este paralelo");

    await db.horarios_curso.delete({ where: { id: horarioId } });
    await this.registrarAuditoria("DELETE", paraleloId, horarioId, {}, userId);
    return { deleted: true };
  }

  static async disponibilidadAulas(params: {
    diaSemana: string;
    horaInicio: string;
    horaFin: string;
    horarioId?: string;
    cursoId?: string;
  }) {
    const { diaSemana, horaInicio, horaFin, horarioId, cursoId } = params;

    const todasAulas = await db.aulas.findMany({
      where: { estado: true },
      select: {
        id: true,
        codigo: true,
        nombre: true,
        capacidad: true,
        ubicacion: true,
      },
      orderBy: { nombre: "asc" },
    });

    const ocupadas = await db.$queryRaw<AulaOcupada[]>`
      SELECT
        hc."aulaId",
        hc."horaInicio",
        hc."horaFin",
        c.nombre AS "nombreCurso",
        p.nombre AS "paraleloNombre",
        d.nombre AS "docenteNombre",
        d.apellido AS "docenteApellido"
      FROM horarios_curso hc
      JOIN paralelos p ON p.id = hc."paraleloId"
      JOIN cursos  c ON c.id = p."cursoId" AND c.estado = true
      JOIN docentes d ON d.id = p."docenteId"
      WHERE hc."diaSemana" = ${diaSemana}::"DiaSemana"
        AND ${horaInicio}  < hc."horaFin"
        AND ${horaFin}     > hc."horaInicio"
        AND (${horarioId ?? null}::uuid IS NULL OR hc.id <> ${horarioId ?? null}::uuid)
        AND (${cursoId ?? null}::uuid IS NULL OR p."cursoId" <> ${cursoId ?? null}::uuid)
      LIMIT 200
    `;
    const ocupadasMap = new Map<string, AulaOcupada>();
    for (const o of ocupadas) {
      ocupadasMap.set(o.aulaId, o);
    }
    return todasAulas.map((aula) => {
      const ocupacion = ocupadasMap.get(aula.id);
      return {
        ...aula,
        disponible: !ocupacion,
        cursoOcupante: ocupacion
          ? {
              nombre: ocupacion.nombreCurso,
              paralelo: ocupacion.paraleloNombre,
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
    paraleloId: string,
    horarioId: string,
    carga: Record<string, any>,
    userId?: string,
  ) {
    try {
      await db.eventos_auditoria.create({
        data: {
          usuarioId: userId ?? null,
          metodo:
            accion === "DELETE"
              ? "DELETE"
              : accion === "CREATE"
                ? "POST"
                : "PUT",
          ruta: `/paralelos/${paraleloId}/horarios`,
          accion: `${accion}_HORARIO`,
          carga,
          actualizadoEn: new Date(),
        },
      });
    } catch {}
  }
}
