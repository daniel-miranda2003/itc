import { db } from "@/config/db";
import { Prisma } from "@prisma/client";
import { Aula } from "@/modules/aulas/aula.entity";

export class AulaRepository {
  private static readonly prisma = db;

  static async findMany(params: Prisma.aulasFindManyArgs) {
    const data = await this.prisma.aulas.findMany(params);
    return data.map((item: any) => new Aula(item));
  }

  static async count(where?: Prisma.aulasWhereInput) {
    return this.prisma.aulas.count({ where });
  }

  static async findById(id: string) {
    const data = await this.prisma.aulas.findFirst({
      where: { id },
    });
    return data ? new Aula(data) : null;
  }

  static async findByCodigo(codigo: string) {
    const data = await this.prisma.aulas.findFirst({
      where: { codigo },
    });
    return data ? new Aula(data) : null;
  }

  static async create(data: Prisma.aulasCreateInput) {
    const result = await this.prisma.aulas.create({ data });
    return new Aula(result);
  }

  static async update(id: string, data: Prisma.aulasUpdateInput) {
    const result = await this.prisma.aulas.update({
      where: { id },
      data,
    });
    return new Aula(result);
  }

  static async delete(id: string) {
    const result = await this.prisma.aulas.delete({
      where: { id },
    });
    return new Aula(result);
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
