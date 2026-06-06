import { AulaRepository } from "../../modules/aulas/aula.repository";
import { formatDateTime } from "../../utils/date";
const serializeAula = (aula) => ({
    ...aula,
    creadoEn: formatDateTime(aula.creadoEn),
    actualizadoEn: formatDateTime(aula.actualizadoEn),
    creadoPorUser: aula.creadoPorUser
        ? { id: aula.creadoPorUser.id, nombreUsuario: aula.creadoPorUser.nombreUsuario }
        : null,
    actualizadoPorUser: aula.actualizadoPorUser
        ? { id: aula.actualizadoPorUser.id, nombreUsuario: aula.actualizadoPorUser.nombreUsuario }
        : null,
});
export class AulaService {
    static async list(params) {
        const { page, limit, search, sortField, sortOrder, estado } = params;
        const skip = (page - 1) * limit;
        const where = {};
        if (search) {
            where.OR = [
                { codigo: { contains: search, mode: "insensitive" } },
                { nombre: { contains: search, mode: "insensitive" } },
            ];
        }
        if (estado !== undefined && estado !== "") {
            where.estado = String(estado) === "true";
        }
        const [total, aulas] = await Promise.all([
            AulaRepository.count(where),
            AulaRepository.findMany({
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
            aulas: aulas.map(serializeAula),
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }
    static async getAll(params) {
        const where = {};
        if (params?.search) {
            where.OR = [
                { codigo: { contains: params.search, mode: "insensitive" } },
                { nombre: { contains: params.search, mode: "insensitive" } },
            ];
        }
        if (params?.estado !== undefined && params.estado !== "") {
            where.estado = String(params.estado) === "true";
        }
        const aulas = await AulaRepository.findMany({
            where,
            orderBy: params?.sortField
                ? { [params.sortField]: params.sortOrder === 1 ? "asc" : "desc" }
                : { nombre: "asc" },
            include: {
                creadoPorUser: { select: { id: true, nombreUsuario: true } },
                actualizadoPorUser: { select: { id: true, nombreUsuario: true } },
            },
        });
        return aulas.map(serializeAula);
    }
    static async getById(id) {
        const aula = await AulaRepository.findById(id);
        if (!aula)
            throw new Error("Aula no encontrada");
        return serializeAula(aula);
    }
    static async create(data, userId) {
        const existing = await AulaRepository.findByCodigo(data.codigo);
        if (existing)
            throw new Error("Ya existe un aula con ese código");
        const aula = await AulaRepository.create({
            codigo: data.codigo.toUpperCase(),
            nombre: data.nombre.toUpperCase(),
            capacidad: data.capacidad,
            ubicacion: data.ubicacion?.toUpperCase(),
            creadoPorUser: { connect: { id: userId } },
            actualizadoEn: new Date(),
        });
        return serializeAula(aula);
    }
    static async update(id, data, userId) {
        const aula = await AulaRepository.findById(id);
        if (!aula)
            throw new Error("Aula no encontrada");
        if (data.codigo && data.codigo !== aula.codigo) {
            const existing = await AulaRepository.findByCodigo(data.codigo);
            if (existing)
                throw new Error("Ya existe un aula con ese código");
        }
        const updateData = { actualizadoPorUser: { connect: { id: userId } } };
        if (data.codigo !== undefined)
            updateData.codigo = data.codigo.toUpperCase();
        if (data.nombre !== undefined)
            updateData.nombre = data.nombre.toUpperCase();
        if (data.capacidad !== undefined)
            updateData.capacidad = data.capacidad;
        if (data.ubicacion !== undefined)
            updateData.ubicacion = data.ubicacion?.toUpperCase() ?? null;
        if (data.estado !== undefined)
            updateData.estado = data.estado;
        const updated = await AulaRepository.update(id, {
            ...updateData,
            actualizadoEn: new Date(),
        });
        return serializeAula(updated);
    }
    static async delete(id) {
        await AulaRepository.findById(id).then((a) => {
            if (!a)
                throw new Error("Aula no encontrada");
        });
        await AulaRepository.delete(id);
        return { deleted: true };
    }
    static async bulkDisable(ids) {
        const result = await AulaRepository.updateMany(ids, { estado: false });
        return { modified: result.count };
    }
}
