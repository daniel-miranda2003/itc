import { db } from "@/config/db";
import { Prisma } from "@prisma/client";

export class FeriadoAcademicoRepository {
  private static readonly prisma = db;

  static async findMany(params: Prisma.feriados_academicosFindManyArgs) {
    return this.prisma.feriados_academicos.findMany(params);
  }

  static async count(where?: Prisma.feriados_academicosWhereInput) {
    return this.prisma.feriados_academicos.count({ where });
  }

  static async findById(id: string) {
    return this.prisma.feriados_academicos.findUnique({
      where: { id },
    });
  }

  static async create(data: Prisma.feriados_academicosCreateInput) {
    return this.prisma.feriados_academicos.create({ data });
  }

  static async update(id: string, data: Prisma.feriados_academicosUpdateInput) {
    return this.prisma.feriados_academicos.update({
      where: { id },
      data,
    });
  }

  static async delete(id: string) {
    return this.prisma.feriados_academicos.delete({
      where: { id },
    });
  }

  static async updateMany(
    ids: string[],
    data: Prisma.feriados_academicosUpdateManyArgs["data"],
  ) {
    return this.prisma.feriados_academicos.updateMany({
      where: { id: { in: ids } },
      data,
    });
  }
}
