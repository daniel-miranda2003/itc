import { db } from "@/config/db";
import { Prisma } from "@prisma/client";
import { Programa } from "@/modules/programas/programa.entity";

export class ProgramaRepository {
  private static readonly prisma = db;

  static async findMany(params: Prisma.programasFindManyArgs) {
    const data = await this.prisma.programas.findMany(params);
    return data.map((item: any) => new Programa(item));
  }

  static async count(where?: Prisma.programasWhereInput) {
    return this.prisma.programas.count({ where });
  }

  static async findById(id: string) {
    const data = await this.prisma.programas.findFirst({
      where: { id },
    });
    return data ? new Programa(data) : null;
  }

  static async findByCodigo(codigo: string) {
    const data = await this.prisma.programas.findFirst({
      where: { codigo },
    });
    return data ? new Programa(data) : null;
  }

  static async findByNombre(nombre: string) {
    const data = await this.prisma.programas.findFirst({
      where: { nombre },
    });
    return data ? new Programa(data) : null;
  }

  static async create(data: Prisma.programasCreateInput) {
    const result = await this.prisma.programas.create({ data });
    return new Programa(result);
  }

  static async update(id: string, data: Prisma.programasUpdateInput) {
    const result = await this.prisma.programas.update({
      where: { id },
      data,
    });
    return new Programa(result);
  }

  static async delete(id: string) {
    const result = await this.prisma.programas.delete({
      where: { id },
    });
    return new Programa(result);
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
