import { db } from "@/config/db";
import { Prisma } from "@prisma/client";
import { Backup } from "@/modules/backups/backup.entity";

export class BackupRepository {
  private static readonly prisma = db;

  static async findMany(params: Prisma.backupsFindManyArgs) {
    const data = await this.prisma.backups.findMany(params);
    return data.map((item: any) => new Backup(item));
  }

  static async count(where?: Prisma.backupsWhereInput) {
    return this.prisma.backups.count({ where });
  }

  static async findById(id: string) {
    const data = await this.prisma.backups.findUnique({
      where: { id },
      include: {
        creadoPorUser: { select: { id: true, nombreUsuario: true } },
      },
    });
    return data ? new Backup(data) : null;
  }

  static async create(data: Prisma.backupsCreateInput) {
    const result = await this.prisma.backups.create({ data });
    return new Backup(result);
  }

  static async update(id: string, data: Prisma.backupsUpdateInput) {
    const result = await this.prisma.backups.update({
      where: { id },
      data,
    });
    return new Backup(result);
  }

  static async delete(id: string) {
    const result = await this.prisma.backups.delete({
      where: { id },
    });
    return new Backup(result);
  }

  static async deleteMany(ids: string[]) {
    return this.prisma.backups.deleteMany({
      where: { id: { in: ids } },
    });
  }

  static async findOldestByTipo(tipo: string, daysOld: number) {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - daysOld);
    return this.prisma.backups.findMany({
      where: {
        tipo,
        creadoEn: { lt: cutoff },
      },
    });
  }
}
