import { db } from "@/config/db";
import { Prisma } from "@prisma/client";

export class PeriodoAcademicoRepository {
  private static readonly prisma = db;

  static async findMany(params: Prisma.periodos_academicosFindManyArgs) {
    return this.prisma.periodos_academicos.findMany(params);
  }

  static async count(where?: Prisma.periodos_academicosWhereInput) {
    return this.prisma.periodos_academicos.count({ where });
  }

  static async findById(id: string) {
    return this.prisma.periodos_academicos.findUnique({
      where: { id },
    });
  }

  static async findByNombre(nombre: string) {
    return this.prisma.periodos_academicos.findFirst({
      where: { nombre },
    });
  }

  static async create(data: Prisma.periodos_academicosCreateInput) {
    return this.prisma.periodos_academicos.create({ data });
  }

  static async update(id: string, data: Prisma.periodos_academicosUpdateInput) {
    return this.prisma.periodos_academicos.update({
      where: { id },
      data,
    });
  }

  static async delete(id: string) {
    return this.prisma.periodos_academicos.delete({
      where: { id },
    });
  }

  static async updateMany(ids: string[], data: Prisma.periodos_academicosUpdateManyArgs["data"]) {
    return this.prisma.periodos_academicos.updateMany({
      where: { id: { in: ids } },
      data,
    });
  }

  static async setAllNotActual() {
    return this.prisma.periodos_academicos.updateMany({
      data: { esActual: false }
    });
  }
}
