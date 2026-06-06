import { UsuarioService } from "../../modules/usuarios/usuario.service";
import { createUsuarioDto, updateUsuarioDto, bulkDisableDto, } from "../../modules/usuarios/usuario.dto";
import { ok, badRequest } from "../../utils/response";
import { ZodError } from "zod";
export class UsuarioController {
    static async getAll(req, res, next) {
        try {
            const search = req.query.search?.toString();
            const rolId = req.query.rolId?.toString();
            const sortField = req.query.sortField?.toString();
            const sortOrder = parseInt(req.query.sortOrder);
            const excludeId = req.user.id;
            const estado = req.query.estado?.toString();
            const result = await UsuarioService.getAll({
                search,
                rolId,
                excludeId,
                sortField,
                sortOrder,
                estado,
            });
            ok(res, result, "Usuarios obtenidos");
        }
        catch (error) {
            next(error);
        }
    }
    static async list(req, res, next) {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const search = req.query.search?.toString();
            const rolId = req.query.rolId?.toString();
            const sortField = req.query.sortField?.toString();
            const sortOrder = parseInt(req.query.sortOrder);
            const excludeId = req.user.id;
            const estado = req.query.estado?.toString();
            const result = await UsuarioService.list({
                page,
                limit,
                search,
                rolId,
                excludeId,
                sortField,
                sortOrder,
                estado,
            });
            ok(res, result, "Usuarios obtenidos");
        }
        catch (error) {
            next(error);
        }
    }
    static async create(req, res, next) {
        try {
            const data = createUsuarioDto.parse(req.body);
            const adminId = req.user.id;
            const result = await UsuarioService.create(data, adminId);
            ok(res, result, "Usuario creado exitosamente");
        }
        catch (error) {
            console.error("Error al crear usuario:", error);
            if (error instanceof ZodError) {
                next(error);
                return;
            }
            const msg = error instanceof Error ? error.message : "Error interno";
            badRequest(res, msg);
        }
    }
    static async update(req, res, next) {
        try {
            const id = req.params.id;
            const data = updateUsuarioDto.parse(req.body);
            const adminId = req.user.id;
            const result = await UsuarioService.update(id, data, adminId);
            ok(res, result, "Usuario actualizado exitosamente");
        }
        catch (error) {
            console.error("Error al actualizar usuario:", error);
            if (error instanceof ZodError) {
                next(error);
                return;
            }
            let msg = "Error interno al actualizar el usuario. Verifique los datos.";
            if (error instanceof Error) {
                if (error.message.includes("uuid") ||
                    error.message.includes("invocation")) {
                    msg = "Error de validación: ID de rol inválido o formato incorrecto.";
                }
                else {
                    msg = error.message;
                }
            }
            badRequest(res, msg);
        }
    }
    static async bulkDisable(req, res, next) {
        try {
            const { ids } = bulkDisableDto.parse(req.body);
            await UsuarioService.bulkDisable(ids);
            ok(res, null, "Usuarios deshabilitados exitosamente");
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : "Error al deshabilitar";
            badRequest(res, msg);
        }
    }
}
