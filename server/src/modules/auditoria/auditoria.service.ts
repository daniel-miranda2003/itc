import { db } from "@/config/db";
import { EventEmitter } from "events";
import type { FiltrosAuditoria, PaginatedAuditoria } from "@/modules/auditoria/auditoria.types";
import { Prisma } from "@prisma/client";

const sseEmitter = new EventEmitter();
sseEmitter.setMaxListeners(100);

export class AuditoriaService {
  private static prisma = db;
  private static ultimoIdEmitido: string | null = null;

  static async listar(filtros: FiltrosAuditoria): Promise<PaginatedAuditoria> {
    const { metodo, accion, usuarioId, ruta, desde, hasta, page = 1, limit = 50 } = filtros;
    const skip = (page - 1) * limit;
    const where: Prisma.eventos_auditoriaWhereInput = {};

    if (metodo) where.metodo = { equals: metodo, mode: "insensitive" };
    if (accion) where.accion = { contains: accion, mode: "insensitive" };
    if (usuarioId) where.usuarioId = usuarioId;
    if (ruta) where.ruta = { contains: ruta, mode: "insensitive" };
    if (desde || hasta) {
      where.creadoEn = {};
      if (desde) where.creadoEn.gte = new Date(desde);
      if (hasta) where.creadoEn.lte = new Date(hasta);
    }

    const [total, eventos] = await Promise.all([
      this.prisma.eventos_auditoria.count({ where }),
      this.prisma.eventos_auditoria.findMany({
        where,
        orderBy: { creadoEn: "desc" },
        skip,
        take: limit,
        select: {
          id: true,
          usuarioId: true,
          metodo: true,
          ruta: true,
          accion: true,
          ip: true,
          agenteUsuario: true,
          carga: true,
          creadoEn: true,
          usuarios_eventos_auditoria_usuarioIdTousuarios: {
            select: { id: true, nombreUsuario: true, correo: true },
          },
        },
      }),
    ]);

    return {
      eventos: eventos.map((e: any) => ({
        ...e,
        usuario: e.usuarios_eventos_auditoria_usuarioIdTousuarios || null,
        usuarios_eventos_auditoria_usuarioIdTousuarios: undefined,
      })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  static async obtenerPorId(id: string) {
    const evento = await this.prisma.eventos_auditoria.findUnique({
      where: { id },
      select: {
        id: true,
        usuarioId: true,
        metodo: true,
        ruta: true,
        accion: true,
        ip: true,
        agenteUsuario: true,
        carga: true,
        creadoEn: true,
        actualizadoEn: true,
        usuarios_eventos_auditoria_usuarioIdTousuarios: {
          select: { id: true, nombreUsuario: true, correo: true, imagen: true },
        },
      },
    });

    if (!evento) return null;

    return {
      ...evento,
      usuario: (evento as any).usuarios_eventos_auditoria_usuarioIdTousuarios || null,
      usuarios_eventos_auditoria_usuarioIdTousuarios: undefined,
    };
  }

  static async suscripcionSSE() {
    const ultimos = await this.prisma.eventos_auditoria.findFirst({
      orderBy: { creadoEn: "desc" },
      select: { id: true },
    });
    this.ultimoIdEmitido = ultimos?.id || null;

    const check = setInterval(async () => {
      try {
        const where: Prisma.eventos_auditoriaWhereInput = {};
        if (this.ultimoIdEmitido) {
          const ultimo = await this.prisma.eventos_auditoria.findUnique({
            where: { id: this.ultimoIdEmitido },
            select: { creadoEn: true },
          });
          if (ultimo) {
            where.creadoEn = { gt: ultimo.creadoEn };
          }
        }

        const nuevos = await this.prisma.eventos_auditoria.findMany({
          where,
          orderBy: { creadoEn: "asc" },
          take: 20,
          select: {
            id: true,
            usuarioId: true,
            metodo: true,
            ruta: true,
            accion: true,
            ip: true,
            agenteUsuario: true,
            carga: true,
            creadoEn: true,
            usuarios_eventos_auditoria_usuarioIdTousuarios: {
              select: { id: true, nombreUsuario: true, correo: true },
            },
          },
        });

        for (const e of nuevos as any[]) {
          const evento = {
            ...e,
            usuario: e.usuarios_eventos_auditoria_usuarioIdTousuarios || null,
            usuarios_eventos_auditoria_usuarioIdTousuarios: undefined,
          };
          sseEmitter.emit("evento", evento);
          this.ultimoIdEmitido = e.id;
        }
      } catch (error) {
        console.error("[AuditoriaService] Error en polling SSE:", error);
      }
    }, 10000);

    return { emitter: sseEmitter, cleanup: () => clearInterval(check) };
  }

  static get emitter() {
    return sseEmitter;
  }
}
