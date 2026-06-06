import { db } from "../../config/db";
import { EventEmitter } from "events";
const sseEmitter = new EventEmitter();
sseEmitter.setMaxListeners(100);
export class SesionService {
    static prisma = db;
    static async listar(filtros) {
        const { activas, usuarioId, ip, desde, hasta, page = 1, limit = 20 } = filtros;
        const skip = (page - 1) * limit;
        const where = {};
        if (activas)
            where.finalizadaEn = null;
        if (usuarioId)
            where.usuarioId = usuarioId;
        if (ip)
            where.ip = { contains: ip, mode: "insensitive" };
        if (desde || hasta) {
            where.iniciadaEn = {};
            if (desde)
                where.iniciadaEn.gte = new Date(desde);
            if (hasta)
                where.iniciadaEn.lte = new Date(hasta);
        }
        const [total, sesiones] = await Promise.all([
            this.prisma.sesiones_login.count({ where }),
            this.prisma.sesiones_login.findMany({
                where,
                orderBy: { iniciadaEn: "desc" },
                skip,
                take: limit,
                select: {
                    id: true,
                    usuarioId: true,
                    ip: true,
                    agenteUsuario: true,
                    iniciadaEn: true,
                    finalizadaEn: true,
                    creadoEn: true,
                    usuario: {
                        select: { id: true, nombreUsuario: true, correo: true, imagen: true },
                    },
                },
            }),
        ]);
        return { sesiones, total, page, limit, totalPages: Math.ceil(total / limit) };
    }
    static async listarActivas() {
        const sesiones = await this.prisma.sesiones_login.findMany({
            where: { finalizadaEn: null },
            orderBy: { iniciadaEn: "desc" },
            select: {
                id: true,
                usuarioId: true,
                ip: true,
                agenteUsuario: true,
                iniciadaEn: true,
                finalizadaEn: true,
                creadoEn: true,
                usuario: {
                    select: { id: true, nombreUsuario: true, correo: true, imagen: true },
                },
            },
        });
        return sesiones;
    }
    static async obtenerPorId(id) {
        const sesion = await this.prisma.sesiones_login.findUnique({
            where: { id },
            select: {
                id: true,
                usuarioId: true,
                ip: true,
                agenteUsuario: true,
                iniciadaEn: true,
                finalizadaEn: true,
                creadoEn: true,
                actualizadoEn: true,
                usuario: {
                    select: {
                        id: true,
                        nombreUsuario: true,
                        correo: true,
                        imagen: true,
                        roles: { select: { id: true, nombre: true } },
                    },
                },
            },
        });
        if (!sesion)
            return null;
        return sesion;
    }
    static async finalizarSesion(id) {
        const sesion = await this.prisma.sesiones_login.findUnique({ where: { id } });
        if (!sesion)
            throw new Error("Sesión no encontrada");
        const actualizada = await this.prisma.sesiones_login.update({
            where: { id },
            data: { finalizadaEn: new Date(), actualizadoEn: new Date() },
            select: {
                id: true,
                usuarioId: true,
                ip: true,
                agenteUsuario: true,
                iniciadaEn: true,
                finalizadaEn: true,
                usuario: {
                    select: { id: true, nombreUsuario: true },
                },
            },
        });
        sseEmitter.emit("sesionFinalizada", actualizada);
        return actualizada;
    }
    static async suscripcionSSE() {
        let ultimoCheck = new Date();
        const check = setInterval(async () => {
            try {
                const nuevas = await this.prisma.sesiones_login.findMany({
                    where: { creadoEn: { gt: ultimoCheck } },
                    orderBy: { creadoEn: "asc" },
                    take: 20,
                    select: {
                        id: true,
                        usuarioId: true,
                        ip: true,
                        agenteUsuario: true,
                        iniciadaEn: true,
                        finalizadaEn: true,
                        creadoEn: true,
                        usuario: {
                            select: { id: true, nombreUsuario: true, correo: true, imagen: true },
                        },
                    },
                });
                if (nuevas.length > 0) {
                    ultimoCheck = new Date();
                    sseEmitter.emit("nuevasSesiones", nuevas);
                }
                // Also check for ended sessions
                const finalizadas = await this.prisma.sesiones_login.findMany({
                    where: {
                        finalizadaEn: { gt: ultimoCheck },
                        NOT: { finalizadaEn: null },
                    },
                    orderBy: { finalizadaEn: "asc" },
                    take: 20,
                    select: {
                        id: true,
                        usuarioId: true,
                        ip: true,
                        agenteUsuario: true,
                        iniciadaEn: true,
                        finalizadaEn: true,
                        usuario: {
                            select: { id: true, nombreUsuario: true },
                        },
                    },
                });
                if (finalizadas.length > 0) {
                    sseEmitter.emit("sesionesFinalizadas", finalizadas);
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
