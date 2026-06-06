import { RolRepository } from "../../modules/roles/rol.repository";
import { formatDateTime } from "../../utils/date";
const serializeRol = (r) => ({
    ...r,
    creadoEn: formatDateTime(r.creadoEn),
    actualizadoEn: formatDateTime(r.actualizadoEn),
});
export class RolService {
    static async list(params) {
        const { page, limit, search, sortField, sortOrder, estado } = params;
        const skip = (page - 1) * limit;
        const where = {};
        if (search) {
            where.nombre = { contains: search, mode: "insensitive" };
        }
        if (estado !== undefined && estado !== "") {
            where.estado = String(estado) === "true";
        }
        const [total, roles] = await Promise.all([
            RolRepository.count(where),
            RolRepository.findMany({
                where,
                skip,
                take: limit,
                orderBy: sortField
                    ? { [sortField]: sortOrder === 1 ? "asc" : "desc" }
                    : { creadoEn: "desc" },
                include: { _count: { select: { usuarios: true, permisos: true } } },
            }),
        ]);
        return {
            roles: roles.map(serializeRol),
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
            where.estado = String(params.estado) === "true";
        }
        const roles = await RolRepository.findMany({
            where,
            orderBy: params?.sortField
                ? { [params.sortField]: params.sortOrder === 1 ? "asc" : "desc" }
                : { nombre: "asc" },
            include: {
                permisos: true,
                _count: { select: { usuarios: true, permisos: true } },
            },
        });
        return roles.map(serializeRol);
    }
    static async getById(id) {
        const rol = await RolRepository.findById(id);
        if (!rol)
            throw new Error("Rol no encontrado");
        return serializeRol(rol);
    }
    static async create(data) {
        const existing = await RolRepository.findByNombre(data.nombre);
        if (existing)
            throw new Error("El rol ya existe");
        const rol = await RolRepository.create({
            nombre: data.nombre.toUpperCase(),
            estado: data.estado ?? true,
            permisos: data.permisos && data.permisos.length > 0
                ? { connect: data.permisos.map((id) => ({ id })) }
                : undefined,
            actualizadoEn: new Date(),
        });
        return this.getById(rol.id);
    }
    static async update(id, data) {
        const rol = await RolRepository.findById(id);
        if (!rol)
            throw new Error("Rol no encontrado");
        if (data.nombre && data.nombre !== rol.nombre) {
            const existing = await RolRepository.findByNombre(data.nombre);
            if (existing)
                throw new Error("El rol ya existe");
        }
        const updateData = { actualizadoEn: new Date() };
        if (data.nombre !== undefined)
            updateData.nombre = data.nombre.toUpperCase();
        if (data.estado !== undefined)
            updateData.estado = data.estado;
        if (data.permisos !== undefined) {
            updateData.permisos = { set: data.permisos.map((id) => ({ id })) };
        }
        await RolRepository.update(id, updateData);
        return this.getById(id);
    }
    static async delete(id) {
        const rol = await this.getById(id);
        if (rol._count?.usuarios > 0) {
            throw new Error("No se puede eliminar un rol que tiene usuarios asignados");
        }
        await RolRepository.delete(id);
        return { deleted: true };
    }
    static async bulkDisable(ids) {
        const result = await RolRepository.updateMany(ids, { estado: false });
        return { modified: result.count };
    }
}
