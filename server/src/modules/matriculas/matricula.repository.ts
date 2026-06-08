import { db } from "@/config/db";
import { Prisma } from "@prisma/client";
import { Matricula } from "@/modules/matriculas/matricula.entity";

export class MatriculaRepository {
  private static readonly prisma = db;

  static async findMany(params: Prisma.matriculasFindManyArgs) {
    const data = await this.prisma.matriculas.findMany(params);
    return data.map((item: any) => new Matricula(item));
  }

  static async count(where?: Prisma.matriculasWhereInput) {
    return this.prisma.matriculas.count({ where });
  }

  static async findFirst(args: Prisma.matriculasFindFirstArgs) {
    const data = await this.prisma.matriculas.findFirst(args);
    return data ? new Matricula(data) : null;
  }

  static async findUnique(args: Prisma.matriculasFindUniqueArgs) {
    const data = await this.prisma.matriculas.findUnique(args);
    return data ? new Matricula(data) : null;
  }

  static async create(
    args: Prisma.matriculasCreateArgs,
    tx?: Prisma.TransactionClient,
  ) {
    const client = tx || this.prisma;
    return client.matriculas.create(args);
  }

  static async update(
    args: Prisma.matriculasUpdateArgs,
    tx?: Prisma.TransactionClient,
  ) {
    const client = tx || this.prisma;
    return client.matriculas.update(args);
  }

  static async updateMany(args: Prisma.matriculasUpdateManyArgs) {
    return this.prisma.matriculas.updateMany(args);
  }

  static async delete(
    args: Prisma.matriculasDeleteArgs,
    tx?: Prisma.TransactionClient,
  ) {
    const client = tx || this.prisma;
    return client.matriculas.delete(args);
  }

  static async findExistingMatricula(estudianteId: string, paraleloId: string, tx?: Prisma.TransactionClient) {
    const client = tx || this.prisma;
    return client.matriculas.findFirst({
      where: {
        estudianteId,
        paraleloId,
        estado: true,
      },
    });
  }

  static async transaction<T>(
    fn: (tx: Prisma.TransactionClient) => Promise<T>,
  ) {
    return this.prisma.$transaction(fn);
  }
}
