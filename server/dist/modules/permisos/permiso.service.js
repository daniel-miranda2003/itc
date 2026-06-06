import { PermisoRepository } from "./permiso.repository";
import { formatDateTime } from "../../utils/date";
const serializePermiso = (p) => ({
    ...p,
    creadoEn: formatDateTime(p.creadoEn),
    actualizadoEn: formatDateTime(p.actualizadoEn),
    creadoPorUser: p.creadoPorUser
        ? { id: p.creadoPorUser.id, nombreUsuario: p.creadoPorUser.nombreUsuario }
        : null,
    actualizadoPorUser: p.actualizadoPorUser
        ? { id: p.actualizadoPorUser.id, nombreUsuario: p.actualizadoPorUser.nombreUsuario }
        : null,
});
export class PermisoService {
    static async list(params) {
        const { page, limit, search, sortField, sortOrder, estado } = params;
        const skip = (page - 1) * limit;
        const where = {};
        if (search) {
            where.nombre = { contains: search, mode: "insensitive" };
        }
        if (estado !== undefined && estado !== "") {
            const estadoBool = String(estado) === "true";
            where.estado = estadoBool;
        }
        const [total, permisos] = await Promise.all([
            PermisoRepository.count(where),
            PermisoRepository.findMany({
                where,
                skip,
                take: limit,
                orderBy: sortField
                    ? { [sortField]: sortOrder === 1 ? "asc" : "desc" }
                    : { creadoEn: "desc" },
                include: {
                    creadoPorUser: { select: { id: true, nombreUsuario: true } },
                    actualizadoPorUser: { select: { id: true, nombreUsuario: true } },
                },
            }),
        ]);
        return {
            permisos: permisos.map(serializePermiso),
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }
    static async getAll(params) {
        const where = {};
        if (params?.search) {
            where.nombre = { contains: params.search, mode: "insensitive" };
        }
        if (params?.estado !== undefined && params.estado !== "") {
            const estadoBool = String(params.estado) === "true";
            where.estado = estadoBool;
        }
        const permisos = await PermisoRepository.findMany({
            where,
            orderBy: params?.sortField
                ? { [params.sortField]: params.sortOrder === 1 ? "asc" : "desc" }
                : { nombre: "asc" },
            include: {
                creadoPorUser: { select: { id: true, nombreUsuario: true } },
                actualizadoPorUser: { select: { id: true, nombreUsuario: true } },
            },
        });
        return permisos.map(serializePermiso);
    }
    static async getById(id) {
        const permiso = await PermisoRepository.findById(id);
        if (!permiso)
            throw new Error("Permiso no encontrado");
        return serializePermiso(permiso);
    }
    static async create(data, userId) {
        const existing = await PermisoRepository.findByNombre(data.nombre);
        if (existing)
            throw new Error("El permiso ya existe");
        const permiso = await PermisoRepository.create({
            nombre: data.nombre.toUpperCase(),
            descripcion: data.descripcion,
            creadoPorUser: { connect: { id: userId } },
            actualizadoPorUser: { connect: { id: userId } },
            actualizadoEn: new Date(),
        });
        return serializePermiso(permiso);
    }
    static async update(id, data, userId) {
        await this.getById(id);
        if (data.nombre) {
            const existing = await PermisoRepository.findByNombre(data.nombre);
            if (existing && existing.id !== id)
                throw new Error("El permiso ya existe");
        }
        const permiso = await PermisoRepository.update(id, {
            nombre: data.nombre?.toUpperCase(),
            descripcion: data.descripcion,
            actualizadoPorUser: { connect: { id: userId } },
            actualizadoEn: new Date(),
        });
        return serializePermiso(permiso);
    }
    static async delete(id) {
        await this.getById(id);
        await PermisoRepository.delete(id);
        return { deleted: true };
    }
    static async bulkDisable(ids) {
        const result = await PermisoRepository.updateMany(ids, { estado: false });
        return { modified: result.count };
    }
}
