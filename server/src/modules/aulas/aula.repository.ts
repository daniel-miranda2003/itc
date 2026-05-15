import { db } from "@/config/db";
import { Prisma } from "@prisma/client";

export class AulaRepository {
  private static readonly prisma = db;

  static async findMany(params: Prisma.aulasFindManyArgs) {
    return this.prisma.aulas.findMany(params);
  }

  static async count(where?: Prisma.aulasWhereInput) {
    return this.prisma.aulas.count({ where });
  }

  static async findById(id: string) {
    return this.prisma.aulas.findFirst({
      where: { id },
    });
  }

  static async findByCodigo(codigo: string) {
    return this.prisma.aulas.findFirst({
      where: { codigo },
    });
  }

  static async create(data: Prisma.aulasCreateInput) {
    return this.prisma.aulas.create({ data });
  }

  static async update(id: string, data: Prisma.aulasUpdateInput) {
    return this.prisma.aulas.update({
      where: { id },
      data,
    });
  }

  static async delete(id: string) {
    return this.prisma.aulas.delete({
      where: { id },
    });
  }

  static async updateMany(
    ids: string[],
    data: Prisma.aulasUpdateManyArgs["data"],
  ) {
    return this.prisma.aulas.updateMany({
      where: { id: { in: ids } },
      data,
    });
  }
}
