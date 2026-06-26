import { Request, Response, NextFunction } from "express";
import { createReadStream } from "fs";
import { BackupService } from "@/modules/backups/backup.service";
import { ok, badRequest, created } from "@/utils/response";

export class BackupController {
  static async list(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const search = req.query.search?.toString();
      const sortField = req.query.sortField?.toString();
      const sortOrder = req.query.sortOrder === "1" ? 1 : -1;

      const result = await BackupService.list({
        page,
        limit,
        search,
        sortField,
        sortOrder,
      });
      ok(res, result, "Respaldos obtenidos");
    } catch (error) {
      next(error);
    }
  }

  static async create(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { tipo } = req.body as { tipo: "FULL" | "INCREMENTAL" };
      if (!tipo || !["FULL", "INCREMENTAL"].includes(tipo)) {
        badRequest(res, "El tipo de respaldo debe ser FULL o INCREMENTAL");
        return;
      }

      const backup = await BackupService.create(tipo, (req.user as any)?.id);
      created(res, backup, "Respaldo iniciado exitosamente");
    } catch (error) {
      next(error);
    }
  }

  static async download(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const id = req.params.id as string;
      const backup = await BackupService.getDownloadPath(id);

      res.setHeader("Content-Disposition", `attachment; filename="${backup.nombre}"`);
      res.setHeader("Content-Type", "application/octet-stream");

      const stream = createReadStream(backup.ruta);
      stream.pipe(res);
      stream.on("error", () => {
        if (!res.headersSent) {
          badRequest(res, "Error al leer el archivo de respaldo");
        }
      });
    } catch (error: any) {
      if (error.message === "Backup no encontrado" || error.message === "Archivo de respaldo no encontrado en el servidor") {
        badRequest(res, error.message);
      } else {
        next(error);
      }
    }
  }

  static async delete(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const id = req.params.id as string;
      await BackupService.delete(id);
      ok(res, null, "Respaldo eliminado exitosamente");
    } catch (error: any) {
      if (error.message === "Backup no encontrado") {
        badRequest(res, error.message);
      } else {
        next(error);
      }
    }
  }

  static async bulkDelete(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { ids } = req.body as { ids: string[] };
      if (!ids || !Array.isArray(ids) || ids.length === 0) {
        badRequest(res, "Debe proporcionar al menos un ID");
        return;
      }
      await BackupService.bulkDelete(ids);
      ok(res, null, "Respaldos eliminados exitosamente");
    } catch (error: any) {
      next(error);
    }
  }

  static async retry(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const id = req.params.id as string;
      const backup = await BackupService.retry(id, (req.user as any)?.id);
      created(res, backup, "Reintentando respaldo...");
    } catch (error: any) {
      if (error.message === "Backup no encontrado" || error.message === "Solo se pueden reintentar respaldos fallidos") {
        badRequest(res, error.message);
      } else {
        badRequest(res, error.message || "Error al reintentar el respaldo");
      }
    }
  }

  static async cleanup(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const result = await BackupService.cleanupOldBackups();
      ok(res, result, "Limpieza de respaldos antiguos completada");
    } catch (error: any) {
      next(error);
    }
  }
}
