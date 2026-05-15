import { db } from "@/config/db";
import { Prisma } from "@prisma/client";

export class DocenteRepository {
  private static readonly prisma = db;

  static async findMany(params: {
    skip?: number;
    take?: number;
    where?: Prisma.docentesWhereInput;
    orderBy?: Prisma.docentesOrderByWithRelationInput;
  }) {
    return this.prisma.docentes.findMany(params);
  }

  static async count(where?: Prisma.docentesWhereInput) {
    return this.prisma.docentes.count({ where });
  }

  static async findById(id: string) {
    return this.prisma.docentes.findFirst({ where: { id } });
  }

  static async findByCI(ci: string) {
    return this.prisma.docentes.findFirst({ where: { ci } });
  }

  static async findByEmail(correo: string) {
    return this.prisma.docentes.findFirst({ where: { correo } });
  }

  static async create(data: Prisma.docentesCreateInput) {
    return this.prisma.docentes.create({ data });
  }

  static async update(id: string, data: Prisma.docentesUpdateInput) {
    return this.prisma.docentes.update({ where: { id }, data });
  }

  static async updateMany(ids: string[], data: Prisma.docentesUpdateManyMutationInput) {
    return this.prisma.docentes.updateMany({ where: { id: { in: ids } }, data });
  }

  static async delete(id: string) {
    return this.prisma.docentes.delete({ where: { id } });
  }
}
