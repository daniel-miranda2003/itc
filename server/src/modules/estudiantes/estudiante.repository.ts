import { db } from "@/config/db";
import { Prisma } from "@prisma/client";
import { Estudiante } from "@/modules/estudiantes/estudiante.entity";

export class EstudianteRepository {
  private static readonly prisma = db;

  static async findMany(params: Prisma.estudiantesFindManyArgs) {
    const data = await this.prisma.estudiantes.findMany(params);
    return data.map((item: any) => new Estudiante(item));
  }

  static async count(where?: Prisma.estudiantesWhereInput) {
    return this.prisma.estudiantes.count({ where });
  }

  static async findFirst(args: Prisma.estudiantesFindFirstArgs) {
    const data = await this.prisma.estudiantes.findFirst(args);
    return data ? new Estudiante(data) : null;
  }

  static async findUnique(args: Prisma.estudiantesFindUniqueArgs) {
    const data = await this.prisma.estudiantes.findUnique(args);
    return data ? new Estudiante(data) : null;
  }

  static async create(args: Prisma.estudiantesCreateArgs, tx?: Prisma.TransactionClient) {
    const client = tx || this.prisma;
    const result = await client.estudiantes.create(args);
    return new Estudiante(result);
  }

  static async update(args: Prisma.estudiantesUpdateArgs, tx?: Prisma.TransactionClient) {
    const client = tx || this.prisma;
    const result = await client.estudiantes.update(args);
    return new Estudiante(result);
  }

  static async updateMany(args: Prisma.estudiantesUpdateManyArgs) {
    return this.prisma.estudiantes.updateMany(args);
  }

  static async delete(args: Prisma.estudiantesDeleteArgs, tx?: Prisma.TransactionClient) {
    const client = tx || this.prisma;
    return client.estudiantes.delete(args);
  }

  static async addContacto(args: Prisma.contactos_estudianteCreateArgs, tx?: Prisma.TransactionClient) {
    const client = tx || this.prisma;
    return client.contactos_estudiante.create(args);
  }

  static async getContactos(estudianteId: string) {
    return this.prisma.contactos_estudiante.findMany({
      where: { estudianteId },
      orderBy: { creadoEn: "desc" },
    });
  }

  static async deleteContacto(id: string, tx?: Prisma.TransactionClient) {
    const client = tx || this.prisma;
    return client.contactos_estudiante.delete({ where: { id } });
  }

  static async transaction<T>(fn: (tx: Prisma.TransactionClient) => Promise<T>) {
    return this.prisma.$transaction(fn);
  }
}