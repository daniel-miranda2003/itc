import { db } from "@/config/db";
import { Prisma } from "@prisma/client";

export class ModalidadRepository {
  private static readonly prisma = db;

  static async findMany(params: Prisma.modalidadesFindManyArgs) {
    return this.prisma.modalidades.findMany(params);
  }

  static async count(where?: Prisma.modalidadesWhereInput) {
    return this.prisma.modalidades.count({ where });
  }

  static async findById(id: string) {
    return this.prisma.modalidades.findUnique({
      where: { id },
    });
  }

  static async findByNombre(nombre: string) {
    return this.prisma.modalidades.findFirst({
      where: { nombre },
    });
  }

  static async create(data: Prisma.modalidadesCreateInput) {
    return this.prisma.modalidades.create({ data });
  }

  static async update(id: string, data: Prisma.modalidadesUpdateInput) {
    return this.prisma.modalidades.update({
      where: { id },
      data,
    });
  }

  static async delete(id: string) {
    return this.prisma.modalidades.delete({
      where: { id },
    });
  }

  static async updateMany(ids: string[], data: Prisma.modalidadesUpdateManyArgs["data"]) {
    return this.prisma.modalidades.updateMany({
      where: { id: { in: ids } },
      data,
    });
  }
}
