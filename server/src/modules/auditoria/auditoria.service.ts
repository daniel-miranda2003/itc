import { db } from "@/config/db";
import { EventEmitter } from "events";
import type { FiltrosAuditoria, PaginatedAuditoria } from "@/modules/auditoria/auditoria.types";
import { Prisma } from "@prisma/client";

const sseEmitter = new EventEmitter();
sseEmitter.setMaxListeners(100);

const SINONIMOS_ACCION: Array<{ texto: string; patron: string[] }> = [
  { texto: "ingreso", patron: ["INICIAR-SESION", "iniciar-sesion"] },
  { texto: "cierre", patron: ["CERRAR-SESION", "cerrar-sesion"] },
  { texto: "sesión", patron: ["SESION", "sesion"] },
  { texto: "alerta", patron: ["NOTIFICAR", "notificar"] },
  { texto: "re-evaluación", patron: ["PREDECIR", "predecir"] },
  { texto: "predic", patron: ["PREDECIR", "predecir"] },
  { texto: "matrícula", patron: ["MATRICULAS", "matriculas"] },
  { texto: "asignación", patron: ["ASIGNAR", "asignar"] },
  { texto: "contraseña", patron: ["CONTRASENA", "PASSWORD", "password", "contrasena"] },
];

function construirFiltroAccion(accion: string): Prisma.eventos_auditoriaWhereInput {
  const minusculas = accion.toLowerCase();
  const extra = SINONIMOS_ACCION.filter(({ texto }) => minusculas.includes(texto)).flatMap(
    ({ patron }) => patron,
  );
  const condiciones: Prisma.eventos_auditoriaWhereInput[] = [
    { accion: { contains: accion, mode: "insensitive" } },
    { ruta: { contains: accion, mode: "insensitive" } },
  ];
  for (const termino of extra) {
    condiciones.push({ accion: { contains: termino, mode: "insensitive" } });
    condiciones.push({ ruta: { contains: termino, mode: "insensitive" } });
  }
  return { OR: condiciones };
}

export class AuditoriaService {
  private static prisma = db;
  private static ultimoIdEmitido: string | null = null;

  static async listar(filtros: FiltrosAuditoria): Promise<PaginatedAuditoria> {
    const { metodo, accion, usuarioId, page = 1, limit = 50 } = filtros;
    const skip = (page - 1) * limit;
    const where: Prisma.eventos_auditoriaWhereInput = {};

    if (metodo) where.metodo = { equals: metodo, mode: "insensitive" };
    if (accion) Object.assign(where, construirFiltroAccion(accion));
    if (usuarioId) where.usuarioId = usuarioId;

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
