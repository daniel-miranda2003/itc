import { FeriadoAcademicoRepository } from "../../modules/feriados-academicos/feriadoAcademico.repository";
import { formatDateTime } from "../../utils/date";
const serializeFeriado = (f) => ({
    ...f,
    creadoEn: formatDateTime(f.creadoEn),
    actualizadoEn: formatDateTime(f.actualizadoEn),
    creadoPorUser: f.creadoPorUser
        ? { id: f.creadoPorUser.id, nombreUsuario: f.creadoPorUser.nombreUsuario }
        : null,
    actualizadoPorUser: f.actualizadoPorUser
        ? {
            id: f.actualizadoPorUser.id,
            nombreUsuario: f.actualizadoPorUser.nombreUsuario,
        }
        : null,
});
export class FeriadoAcademicoService {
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
        const [total, feriados] = await Promise.all([
            FeriadoAcademicoRepository.count(where),
            FeriadoAcademicoRepository.findMany({
                where,
                skip,
                take: limit,
                orderBy: sortField
                    ? { [sortField]: sortOrder === 1 ? "asc" : "desc" }
                    : { mes: "asc", dia: "asc" },
                include: {
                    creadoPorUser: { select: { id: true, nombreUsuario: true } },
                    actualizadoPorUser: { select: { id: true, nombreUsuario: true } },
                },
            }),
        ]);
        return {
            feriados: feriados.map(serializeFeriado),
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
        const feriados = await FeriadoAcademicoRepository.findMany({
            where,
            orderBy: params?.sortField
                ? { [params.sortField]: params.sortOrder === 1 ? "asc" : "desc" }
                : { mes: "asc", dia: "asc" },
            include: {
                creadoPorUser: { select: { id: true, nombreUsuario: true } },
                actualizadoPorUser: { select: { id: true, nombreUsuario: true } },
            },
        });
        return feriados.map(serializeFeriado);
    }
    static async getById(id) {
        const feriado = await FeriadoAcademicoRepository.findById(id);
        if (!feriado)
            throw new Error("Feriado no encontrado");
        return serializeFeriado(feriado);
    }
    static async create(data, userId) {
        const feriado = await FeriadoAcademicoRepository.create({
            nombre: data.nombre.toUpperCase(),
            mes: data.mes,
            dia: data.dia,
            creadoPorUser: { connect: { id: userId } },
            actualizadoPorUser: { connect: { id: userId } },
            actualizadoEn: new Date(),
        });
        return serializeFeriado(feriado);
    }
    static async update(id, data, userId) {
        await this.getById(id);
        const updateData = {
            actualizadoPorUser: { connect: { id: userId } },
            actualizadoEn: new Date(),
        };
        if (data.nombre !== undefined)
            updateData.nombre = data.nombre.toUpperCase();
        if (data.mes !== undefined)
            updateData.mes = data.mes;
        if (data.dia !== undefined)
            updateData.dia = data.dia;
        if (data.estado !== undefined)
            updateData.estado = data.estado;
        const feriado = await FeriadoAcademicoRepository.update(id, updateData);
        return serializeFeriado(feriado);
    }
    static async delete(id) {
        await this.getById(id);
        await FeriadoAcademicoRepository.delete(id);
        return { deleted: true };
    }
    static async bulkDisable(ids) {
        const result = await FeriadoAcademicoRepository.updateMany(ids, {
            estado: false,
        });
        return { modified: result.count };
    }
}
