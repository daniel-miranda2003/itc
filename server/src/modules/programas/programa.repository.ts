import { db } from "@/config/db";
import { Prisma } from "@prisma/client";

export class ProgramaRepository {
  private static readonly prisma = db;

  static async findMany(params: Prisma.programasFindManyArgs) {
    return this.prisma.programas.findMany(params);
  }

  static async count(where?: Prisma.programasWhereInput) {
    return this.prisma.programas.count({ where });
  }

  static async findById(id: string) {
    return this.prisma.programas.findFirst({
      where: { id },
    });
  }

  static async findByCodigo(codigo: string) {
    return this.prisma.programas.findFirst({
      where: { codigo },
    });
  }

  static async findByNombre(nombre: string) {
    return this.prisma.programas.findFirst({
      where: { nombre },
    });
  }

  static async create(data: Prisma.programasCreateInput) {
    return this.prisma.programas.create({ data });
  }

  static async update(id: string, data: Prisma.programasUpdateInput) {
    return this.prisma.programas.update({
      where: { id },
      data,
    });
  }

  static async delete(id: string) {
    return this.prisma.programas.delete({
      where: { id },
    });
  }

  static async updateMany(
    ids: string[],
    data: Prisma.programasUpdateManyArgs["data"],
  ) {
    return this.prisma.programas.updateMany({
      where: { id: { in: ids } },
      data,
    });
  }
}
