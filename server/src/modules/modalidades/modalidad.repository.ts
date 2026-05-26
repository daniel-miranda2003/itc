import { db } from "@/config/db";
import { Prisma } from "@prisma/client";
import { Modalidad } from "@/modules/modalidades/modalidad.entity";

export class ModalidadRepository {
  private static readonly prisma = db;

  static async findMany(params: Prisma.modalidadesFindManyArgs) {
    const data = await this.prisma.modalidades.findMany(params);
    return data.map((item) => new Modalidad(item));
  }

  static async count(where?: Prisma.modalidadesWhereInput) {
    return this.prisma.modalidades.count({ where });
  }

  static async findById(id: string) {
    const data = await this.prisma.modalidades.findUnique({
      where: { id },
    });
    return data ? new Modalidad(data) : null;
  }

  static async findByNombre(nombre: string) {
    const data = await this.prisma.modalidades.findFirst({
      where: { nombre },
    });
    return data ? new Modalidad(data) : null;
  }

  static async create(data: Prisma.modalidadesCreateInput) {
    const result = await this.prisma.modalidades.create({ data });
    return new Modalidad(result);
  }

  static async update(id: string, data: Prisma.modalidadesUpdateInput) {
    const result = await this.prisma.modalidades.update({
      where: { id },
      data,
    });
    return new Modalidad(result);
  }

  static async delete(id: string) {
    const result = await this.prisma.modalidades.delete({
      where: { id },
    });
    return new Modalidad(result);
  }

  static async updateMany(
    ids: string[],
    data: Prisma.modalidadesUpdateManyArgs["data"],
  ) {
    return this.prisma.modalidades.updateMany({
      where: { id: { in: ids } },
      data,
    });
  }
}
