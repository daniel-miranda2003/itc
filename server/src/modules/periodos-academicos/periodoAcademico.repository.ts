import { db } from "@/config/db";
import { Prisma } from "@prisma/client";
import { PeriodoAcademico } from "@/modules/periodos-academicos/periodoAcademico.entity";

export class PeriodoAcademicoRepository {
  private static readonly prisma = db;

  static async findMany(params: Prisma.periodos_academicosFindManyArgs) {
    const data = await this.prisma.periodos_academicos.findMany(params);
    return data.map((item: any) => new PeriodoAcademico(item));
  }

  static async count(where?: Prisma.periodos_academicosWhereInput) {
    return this.prisma.periodos_academicos.count({ where });
  }

  static async findById(id: string) {
    const data = await this.prisma.periodos_academicos.findUnique({
      where: { id },
    });
    return data ? new PeriodoAcademico(data) : null;
  }

  static async findByNombre(nombre: string) {
    const data = await this.prisma.periodos_academicos.findFirst({
      where: { nombre },
    });
    return data ? new PeriodoAcademico(data) : null;
  }

  static async create(data: Prisma.periodos_academicosCreateInput) {
    const result = await this.prisma.periodos_academicos.create({ data });
    return new PeriodoAcademico(result);
  }

  static async update(id: string, data: Prisma.periodos_academicosUpdateInput) {
    const result = await this.prisma.periodos_academicos.update({
      where: { id },
      data,
    });
    return new PeriodoAcademico(result);
  }

  static async delete(id: string) {
    const result = await this.prisma.periodos_academicos.delete({
      where: { id },
    });
    return new PeriodoAcademico(result);
  }

  static async updateMany(
    ids: string[],
    data: Prisma.periodos_academicosUpdateManyArgs["data"],
  ) {
    return this.prisma.periodos_academicos.updateMany({
      where: { id: { in: ids } },
      data,
    });
  }

  static async findActual() {
    const data = await this.prisma.periodos_academicos.findFirst({
      where: { esActual: true, estado: true },
    });
    return data ? new PeriodoAcademico(data) : null;
  }

  static async setAllNotActual() {
    return this.prisma.periodos_academicos.updateMany({
      where: {},
      data: { esActual: false },
    });
  }
}
