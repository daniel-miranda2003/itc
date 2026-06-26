import { execSync, exec } from "child_process";
import { promisify } from "util";
const execPromise = promisify(exec);
import { existsSync, unlinkSync, mkdirSync, statSync, createReadStream } from "fs";
import { join } from "path";
import { createHash } from "crypto";
import { Prisma } from "@prisma/client";
import { BackupRepository } from "@/modules/backups/backup.repository";
import { env } from "@/config/env";
import { formatDateTime } from "@/utils/date";

function parseDatabaseUrl(url: string) {
  const parsed = new URL(url);
  return {
    host: parsed.hostname,
    port: parsed.port,
    database: parsed.pathname.replace("/", ""),
    user: decodeURIComponent(parsed.username),
    password: decodeURIComponent(parsed.password),
  };
}

function getTotalTableCount(): number {
  try {
    const db = parseDatabaseUrl(env.DATABASE_URL);
    const result = execSync(
      `psql -U "${db.user}" -h "${db.host}" -p "${db.port}" -d "${db.database}" -t -A -c "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE';"`,
      {
        env: { ...process.env, PGPASSWORD: db.password },
        encoding: "utf-8",
        timeout: 10000,
      },
    );
    return parseInt(result.trim(), 10) || 0;
  } catch {
    return 0;
  }
}

function getChangedTables(): string[] {
  try {
    const db = parseDatabaseUrl(env.DATABASE_URL);
    const result = execSync(
      `psql -U "${db.user}" -h "${db.host}" -p "${db.port}" -d "${db.database}" -t -A -c "SELECT schemaname || '.' || relname FROM pg_stat_user_tables WHERE n_tup_ins + n_tup_upd + n_tup_del > 0;"`,
      {
        env: { ...process.env, PGPASSWORD: db.password },
        encoding: "utf-8",
        timeout: 10000,
      },
    );
    return result
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
  } catch {
    return [];
  }
}

function computeSha256(filepath: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const hash = createHash("sha256");
    const stream = createReadStream(filepath);
    stream.on("data", (chunk) => hash.update(chunk));
    stream.on("end", () => resolve(hash.digest("hex")));
    stream.on("error", reject);
  });
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

const serializeBackup = (b: any) => ({
  ...b,
  tamano: b.tamano ? Number(b.tamano) : 0,
  tamanoFormateado: b.tamano ? formatBytes(Number(b.tamano)) : "0 B",
  creadoEn: formatDateTime(b.creadoEn),
  actualizadoEn: formatDateTime(b.actualizadoEn),
});

export class BackupService {
  private static getBackupDir(): string {
    const now = new Date();
    const year = now.getFullYear().toString().padStart(4, "0");
    const month = (now.getMonth() + 1).toString().padStart(2, "0");
    const day = now.getDate().toString().padStart(2, "0");
    const base = env.BACKUP_DIR || "./backups";
    const dir = `${base}/${year}/${month}/${day}`;
    if (!existsSync(dir)) {
      mkdirSync(dir, { recursive: true });
    }
    return dir;
  }

  static async list(params: {
    page: number;
    limit: number;
    search?: string;
    sortField?: string;
    sortOrder?: number;
  }) {
    const { page, limit, search, sortField, sortOrder } = params;
    const skip = (page - 1) * limit;
    const where: Prisma.backupsWhereInput = {};

    if (search) {
      where.nombre = { contains: search, mode: "insensitive" };
    }

    const [total, backups] = await Promise.all([
      BackupRepository.count(where),
      BackupRepository.findMany({
        where,
        skip,
        take: limit,
        orderBy: sortField
          ? { [sortField]: sortOrder === 1 ? "asc" : "desc" }
          : { creadoEn: "desc" },
        include: {
          creadoPorUser: { select: { id: true, nombreUsuario: true } },
        },
      }),
    ]);

    return {
      backups: backups.map(serializeBackup),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  static async getById(id: string) {
    const backup = await BackupRepository.findById(id);
    if (!backup) throw new Error("Backup no encontrado");
    return serializeBackup(backup);
  }

  static async retry(id: string, userId?: string) {
    const backup = await BackupRepository.findById(id);
    if (!backup) throw new Error("Backup no encontrado");
    if (backup.estado !== "FAILED") throw new Error("Solo se pueden reintentar respaldos fallidos");
    return this.create(backup.tipo as "FULL" | "INCREMENTAL", userId);
  }

  static async create(tipo: "FULL" | "INCREMENTAL", userId?: string) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-").replace("Z", "");
    const backupDir = this.getBackupDir();
    const filename = `backup_${tipo.toLowerCase()}_${timestamp}.dump`;
    const filepath = join(backupDir, filename);

    const backupRecord = await BackupRepository.create({
      nombre: filename,
      tipo,
      ruta: filepath,
      comprimido: true,
      estado: "IN_PROGRESS",
      tablas: 0,
      creadoEn: new Date(),
      actualizadoEn: new Date(),
      creadoPorUser: userId ? { connect: { id: userId } } : undefined,
    });

    // Run backup asynchronously (don't block the response)
    this.runBackupInBackground(backupRecord.id, tipo, filepath)
      .catch((err) => console.error("[BackupService] Background backup failed:", err));

    return this.getById(backupRecord.id);
  }

  private static async runBackupInBackground(id: string, tipo: "FULL" | "INCREMENTAL", filepath: string) {
    try {
      const db = parseDatabaseUrl(env.DATABASE_URL);
      const connString = `postgresql://${db.user}:${db.password}@${db.host}:${db.port}/${db.database}`;

      if (tipo === "FULL") {
        await execPromise(
          `pg_dump --format=custom --compress=9 --file="${filepath}" "${connString}"`,
          {
            env: { ...process.env, PGPASSWORD: db.password },
            timeout: 600000,
          },
        );
      } else {
        const tables = getChangedTables();
        if (tables.length === 0) {
          await BackupRepository.update(id, {
            estado: "COMPLETED",
            tablas: 0,
            tamano: 0,
            actualizadoEn: new Date(),
            errorMensaje: "No se encontraron tablas con cambios desde el último respaldo completo",
          });
          return;
        }

        const tableArgs = tables.map((t) => `--table="${t}"`).join(" ");
        await execPromise(
          `pg_dump --format=custom --compress=9 ${tableArgs} --file="${filepath}" "${connString}"`,
          {
            env: { ...process.env, PGPASSWORD: db.password },
            timeout: 600000,
          },
        );

        const stats = statSync(filepath);
        const sha256 = await computeSha256(filepath);
        await BackupRepository.update(id, {
          estado: "COMPLETED",
          tablas: tables.length,
          tamano: stats.size,
          sha256,
          actualizadoEn: new Date(),
        });
        return;
      }

      const totalTables = getTotalTableCount();
      const stats = statSync(filepath);
      const sha256 = await computeSha256(filepath);
      await BackupRepository.update(id, {
        estado: "COMPLETED",
        tablas: totalTables,
        tamano: stats.size,
        sha256,
        actualizadoEn: new Date(),
      });
    } catch (error: any) {
      const errorMsg = error.stderr?.toString() || error.message || "Error desconocido al generar el respaldo";
      await BackupRepository.update(id, {
        estado: "FAILED",
        errorMensaje: errorMsg.slice(0, 1000),
        actualizadoEn: new Date(),
      });

      if (existsSync(filepath)) {
        try { unlinkSync(filepath); } catch {}
      }
    }
  }

  static async delete(id: string) {
    const backup = await BackupRepository.findById(id);
    if (!backup) throw new Error("Backup no encontrado");

    if (existsSync(backup.ruta)) {
      try { unlinkSync(backup.ruta); } catch {}
    }

    await BackupRepository.delete(id);
    return { deleted: true };
  }

  static async bulkDelete(ids: string[]) {
    const backups = await BackupRepository.findMany({
      where: { id: { in: ids } },
    });

    for (const backup of backups) {
      if (existsSync(backup.ruta)) {
        try { unlinkSync(backup.ruta); } catch {}
      }
    }

    const result = await BackupRepository.deleteMany(ids);
    return { modified: result.count };
  }

  static getDownloadPath(id: string) {
    const dir = this.getBackupDir();

    const backup = BackupRepository.findById(id).then((b) => {
      if (!b) throw new Error("Backup no encontrado");
      if (!existsSync(b.ruta)) throw new Error("Archivo de respaldo no encontrado en el servidor");
      return b;
    });

    return backup;
  }

  static async cleanupOldBackups() {
    const days = env.BACKUP_RETENTION_DAYS;
    const fullBackups = await BackupRepository.findOldestByTipo("FULL", days);
    const incrementalBackups = await BackupRepository.findOldestByTipo("INCREMENTAL", days);
    const oldBackups = [...fullBackups, ...incrementalBackups];

    for (const backup of oldBackups) {
      if (existsSync(backup.ruta)) {
        try { unlinkSync(backup.ruta); } catch {}
      }
    }

    if (oldBackups.length > 0) {
      await BackupRepository.deleteMany(oldBackups.map((b) => b.id));
    }

    return { cleaned: oldBackups.length };
  }
}
