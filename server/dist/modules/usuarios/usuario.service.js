import bcrypt from "bcryptjs";
import { UsuarioRepository } from "../../modules/usuarios/usuario.repository";
import { formatDateTime } from "../../utils/date";
export const serializeUsuario = (u) => ({
    ...u,
    rol: u.roles ?? u.rol,
    roles: undefined,
    creadoEn: formatDateTime(u.creadoEn),
    actualizadoEn: formatDateTime(u.actualizadoEn),
    creadoPorUser: u.creadoPorUser
        ? { id: u.creadoPorUser.id, nombreUsuario: u.creadoPorUser.nombreUsuario }
        : undefined,
    actualizadoPorUser: u.actualizadoPorUser
        ? { id: u.actualizadoPorUser.id, nombreUsuario: u.actualizadoPorUser.nombreUsuario }
        : undefined,
});
function buildOrderBy(sortField, sortOrder) {
    const order = sortOrder === 1 ? "asc" : "desc";
    const fields = sortField.replace("rol.", "roles.").split(".");
    return fields.reduceRight((acc, field) => ({ [field]: acc }), order);
}
export class UsuarioService {
    static async list(params) {
        const { page, limit, search, sortField, sortOrder, rolId, excludeId, estado, } = params;
        const skip = (page - 1) * limit;
        const where = {};
        if (search) {
            where.OR = [
                { nombreUsuario: { contains: search, mode: "insensitive" } },
                { correo: { contains: search, mode: "insensitive" } },
            ];
        }
        if (rolId)
            where.rolId = rolId;
        if (excludeId)
            where.id = { not: excludeId };
        if (estado !== undefined && estado !== "") {
            where.estado = String(estado) === "true";
        }
        const [total, usuarios] = await Promise.all([
            UsuarioRepository.count(where),
            UsuarioRepository.findMany({
                where,
                skip,
                take: limit,
                orderBy: sortField
                    ? buildOrderBy(sortField, sortOrder ?? 1)
                    : { creadoEn: "desc" },
                include: { roles: { select: { id: true, nombre: true } } },
            }),
        ]);
        return {
            usuarios: usuarios.map(serializeUsuario),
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
                { nombreUsuario: { contains: params.search, mode: "insensitive" } },
                { correo: { contains: params.search, mode: "insensitive" } },
            ];
        }
        if (params?.rolId)
            where.rolId = params.rolId;
        if (params?.excludeId)
            where.id = { not: params.excludeId };
        if (params?.estado !== undefined && params.estado !== "") {
            where.estado = String(params.estado) === "true";
        }
        const usuarios = await UsuarioRepository.findMany({
            where,
            orderBy: params?.sortField
                ? buildOrderBy(params.sortField, params.sortOrder ?? 1)
                : { nombreUsuario: "asc" },
            include: { roles: { select: { id: true, nombre: true } } },
        });
        return usuarios.map(serializeUsuario);
    }
    static async getById(id) {
        const usuario = await UsuarioRepository.findById(id);
        if (!usuario)
            throw new Error("Usuario no encontrado");
        return serializeUsuario(usuario);
    }
    static async create(data, userId) {
        const existing = await UsuarioRepository.findByUsername(data.nombreUsuario);
        if (existing)
            throw new Error("El nombre de usuario ya existe");
        const existingCorreo = await UsuarioRepository.findByEmail(data.correo);
        if (existingCorreo)
            throw new Error("El correo electrónico ya existe");
        const tempPassword = Math.random().toString(36).slice(-8);
        const hashedPassword = await bcrypt.hash(tempPassword, 10);
        const usuario = await UsuarioRepository.create({
            nombreUsuario: data.nombreUsuario,
            correo: data.correo,
            contrasena: hashedPassword,
            roles: { connect: { id: data.rolId } },
            creadoPor: userId,
            actualizadoEn: new Date(),
        });
        return serializeUsuario(usuario);
    }
    static async update(id, data, userId) {
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (data.rolId !== undefined && !uuidRegex.test(data.rolId)) {
            throw new Error(`rolId inválido: se esperaba un UUID`);
        }
        if (userId !== undefined && !uuidRegex.test(userId)) {
            userId = undefined;
        }
        const usuario = await UsuarioRepository.findById(id);
        if (!usuario)
            throw new Error("Usuario no encontrado");
        if (data.nombreUsuario && data.nombreUsuario !== usuario.nombreUsuario) {
            const existing = await UsuarioRepository.findByUsername(data.nombreUsuario);
            if (existing)
                throw new Error("El nombre de usuario ya existe");
        }
        if (data.correo && data.correo !== usuario.correo) {
            const existing = await UsuarioRepository.findByEmail(data.correo);
            if (existing)
                throw new Error("El correo electrónico ya existe");
        }
        const updateData = {
            actualizadoPor: userId ?? null,
            actualizadoEn: new Date(),
        };
        if (data.nombreUsuario !== undefined)
            updateData.nombreUsuario = data.nombreUsuario;
        if (data.correo !== undefined)
            updateData.correo = data.correo;
        if (data.rolId !== undefined)
            updateData.roles = { connect: { id: data.rolId } };
        if (data.estado !== undefined)
            updateData.estado = data.estado;
        const updated = await UsuarioRepository.update(id, updateData);
        // Fetch with roles for complete serialization
        const withRoles = await UsuarioRepository.findMany({
            where: { id: updated.id },
            include: { roles: { select: { id: true, nombre: true } } },
        });
        return serializeUsuario(withRoles[0]);
    }
    static async delete(id) {
        await UsuarioRepository.findById(id).then((u) => {
            if (!u)
                throw new Error("Usuario no encontrado");
        });
        await UsuarioRepository.delete(id);
        return { deleted: true };
    }
    static async bulkDisable(ids) {
        const result = await UsuarioRepository.updateMany(ids, { estado: false });
        return { modified: result.count };
    }
}
