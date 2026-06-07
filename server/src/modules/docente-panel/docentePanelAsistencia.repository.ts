import { db } from "@/config/db";
import { Prisma } from "@prisma/client";

export class AsistenciaRepository {
  static async findMany(params: Prisma.asistenciasFindManyArgs) {
    return db.asistencias.findMany(params);
  }

  static async count(where?: Prisma.asistenciasWhereInput) {
    return db.asistencias.count({ where });
  }

  static async findUnique(where: Prisma.asistenciasWhereUniqueInput) {
    return db.asistencias.findUnique({ where });
  }

  static async upsert(args: Prisma.asistenciasUpsertArgs) {
    return db.asistencias.upsert(args);
  }

  static async create(data: Prisma.asistenciasCreateInput) {
    return db.asistencias.create({ data });
  }

  static async update(
    where: Prisma.asistenciasWhereUniqueInput,
    data: Prisma.asistenciasUpdateInput,
  ) {
    return db.asistencias.update({ where, data });
  }

  static async createMany(data: Prisma.asistenciasCreateManyInput[]) {
    return db.asistencias.createMany({ data, skipDuplicates: true });
  }

  static async findParaleloById(paraleloId: string) {
    return db.paralelos.findUnique({
      where: { id: paraleloId },
      include: {
        cursos: {
          select: { fechaInicio: true, fechaFin: true },
        },
      },
    });
  }

  static async findFeriadoByFecha(mes: number, dia: number) {
    return db.feriados_academicos.findFirst({
      where: { mes, dia, estado: true },
    });
  }

  static async findHorariosByParalelo(paraleloId: string) {
    return db.horarios_curso.findMany({
      where: { paraleloId },
      select: { diaSemana: true, horaInicio: true, horaFin: true },
    });
  }

  static async findEstudiantesByParalelo(paraleloId: string) {
    return db.matriculas.findMany({
      where: { paraleloId, estado: true },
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
      orderBy: [
        { estudiantes: { apellido: "asc" } },
        { estudiantes: { nombre: "asc" } },
      ],
    });
  }
}
