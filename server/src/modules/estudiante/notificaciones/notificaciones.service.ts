import { db } from "@/config/db";

const LIMITE_POR_DEFECTO = 20;
const LIMITE_MAXIMO = 100;

export interface PaginacionNotificaciones {
  page?: number;
  limit?: number;
}

function aplicarPaginacion(
  page?: number,
  limit?: number,
): { skip: number; take: number } {
  const pagina =
    typeof page === "number" && Number.isInteger(page) && page > 0 ? page : 1;
  const limiteBase =
    typeof limit === "number" && Number.isInteger(limit) && limit > 0
      ? limit
      : LIMITE_POR_DEFECTO;
  const limite = Math.min(limiteBase, LIMITE_MAXIMO);
  return { skip: (pagina - 1) * limite, take: limite };
}

export class NotificacionesService {
  static async listar(
    estudianteId: string,
    opts: PaginacionNotificaciones = {},
  ) {
    const { skip, take } = aplicarPaginacion(opts.page, opts.limit);
    return db.app_notificaciones.findMany({
      where: { estudianteId, eliminadoEn: null },
      orderBy: { creadoEn: "desc" },
      select: {
        id: true,
        titulo: true,
        mensaje: true,
        nivel: true,
        datos: true,
        leidoEn: true,
        creadoEn: true,
      },
      skip,
      take,
    });
  }

  static async marcarLeida(estudianteId: string, notificacionId: string) {
    const notif = await db.app_notificaciones.findFirst({
      where: { id: notificacionId, estudianteId, eliminadoEn: null },
    });
    if (!notif) return false;

    await db.app_notificaciones.update({
      where: { id: notificacionId },
      data: { leidoEn: new Date() },
    });
    return true;
  }

  static async marcarTodasLeidas(estudianteId: string) {
    await db.app_notificaciones.updateMany({
      where: { estudianteId, leidoEn: null, eliminadoEn: null },
      data: { leidoEn: new Date() },
    });
  }

  static async eliminar(estudianteId: string, notificacionId: string) {
    const notif = await db.app_notificaciones.findFirst({
      where: { id: notificacionId, estudianteId, eliminadoEn: null },
    });
    if (!notif) return false;

    await db.app_notificaciones.update({
      where: { id: notificacionId },
      data: { eliminadoEn: new Date() },
    });
    return true;
  }

  static async noLeidas(estudianteId: string) {
    return db.app_notificaciones.count({
      where: { estudianteId, leidoEn: null, eliminadoEn: null },
    });
  }

  static async crear(
    estudianteId: string,
    titulo: string,
    mensaje: string,
    nivel?: string,
    datos?: Record<string, unknown>,
  ) {
    return db.app_notificaciones.create({
      data: {
        estudianteId,
        titulo,
        mensaje,
        nivel: nivel ?? "info",
        datos: datos as any,
      },
    });
  }
}
