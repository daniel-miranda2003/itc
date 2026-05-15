import { db } from "@/config/db";
import { Prisma } from "@prisma/client";

export class CursoRepository {
  private static readonly prisma = db;

  static async findMany(params: Prisma.cursosFindManyArgs) {
    return this.prisma.cursos.findMany(params);
  }

  static async count(where?: Prisma.cursosWhereInput) {
    return this.prisma.cursos.count({ where });
  }

  static async findFirst(args: Prisma.cursosFindFirstArgs) {
    return this.prisma.cursos.findFirst(args);
  }

  static async findUnique(args: Prisma.cursosFindUniqueArgs) {
    return this.prisma.cursos.findUnique(args);
  }

  static async create(
    args: Prisma.cursosCreateArgs,
    tx?: Prisma.TransactionClient,
  ) {
    const client = tx || this.prisma;
    console.log("Prisma create args:", JSON.stringify(args, null, 2));
    return client.cursos.create(args);
  }

  static async update(
    args: Prisma.cursosUpdateArgs,
    tx?: Prisma.TransactionClient,
  ) {
    const client = tx || this.prisma;
    return client.cursos.update(args);
  }

  static async updateMany(args: Prisma.cursosUpdateManyArgs) {
    return this.prisma.cursos.updateMany(args);
  }

  static async createParalelo(
    args: Prisma.paralelosCreateArgs,
    tx?: Prisma.TransactionClient,
  ) {
    const client = tx || this.prisma;
    return client.paralelos.create(args);
  }

  static async updateParalelo(
    args: Prisma.paralelosUpdateArgs,
    tx?: Prisma.TransactionClient,
  ) {
    const client = tx || this.prisma;
    return client.paralelos.update(args);
  }

  static async upsertPolitica(
    args: Prisma.politicas_calificacionUpsertArgs,
    tx?: Prisma.TransactionClient,
  ) {
    const client = tx || this.prisma;
    return client.politicas_calificacion.upsert(args);
  }

  static async transaction<T>(
    fn: (tx: Prisma.TransactionClient) => Promise<T>,
  ) {
    return this.prisma.$transaction(fn);
  }
}
