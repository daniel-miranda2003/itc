import { db } from "../../config/db";
import { EventEmitter } from "events";
const sseEmitter = new EventEmitter();
sseEmitter.setMaxListeners(100);
export class AuditoriaService {
    static prisma = db;
    static ultimoIdEmitido = null;
    static async listar(filtros) {
        const { metodo, accion, usuarioId, ruta, desde, hasta, page = 1, limit = 50 } = filtros;
        const skip = (page - 1) * limit;
        const where = {};
        if (metodo)
            where.metodo = { equals: metodo, mode: "insensitive" };
        if (accion)
            where.accion = { contains: accion, mode: "insensitive" };
        if (usuarioId)
            where.usuarioId = usuarioId;
        if (ruta)
            where.ruta = { contains: ruta, mode: "insensitive" };
        if (desde || hasta) {
            where.creadoEn = {};
            if (desde)
                where.creadoEn.gte = new Date(desde);
            if (hasta)
                where.creadoEn.lte = new Date(hasta);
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
            eventos: eventos.map((e) => ({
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
    static async obtenerPorId(id) {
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
        if (!evento)
            return null;
        return {
            ...evento,
            usuario: evento.usuarios_eventos_auditoria_usuarioIdTousuarios || null,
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
                const where = {};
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
                for (const e of nuevos) {
                    const evento = {
                        ...e,
                        usuario: e.usuarios_eventos_auditoria_usuarioIdTousuarios || null,
                        usuarios_eventos_auditoria_usuarioIdTousuarios: undefined,
                    };
                    sseEmitter.emit("evento", evento);
                    this.ultimoIdEmitido = e.id;
                }
            }
            catch {
                // ignore polling errors
            }
        }, 10000);
        return { emitter: sseEmitter, cleanup: () => clearInterval(check) };
    }
    static get emitter() {
        return sseEmitter;
    }
}
