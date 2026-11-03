import { db } from "@/config/db";
import { Prisma } from "@prisma/client";

export class AcademicoRepository {
  private static readonly prisma = db;

  static async findManyMatriculas(args: Prisma.matriculasFindManyArgs): Promise<any[]> {
    return this.prisma.matriculas.findMany(args);
  }

  static async findManyCalificaciones(args: Prisma.calificacionesFindManyArgs): Promise<any[]> {
    return this.prisma.calificaciones.findMany(args);
  }

  static async findManyAsistencias(args: Prisma.asistenciasFindManyArgs): Promise<any[]> {
    return this.prisma.asistencias.findMany(args);
  }
}
