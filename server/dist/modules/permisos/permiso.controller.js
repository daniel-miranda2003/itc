import { PermisoService } from "../../modules/permisos/permiso.service";
import { createPermisoDto, updatePermisoDto, bulkDisableDto, } from "../../modules/permisos/permiso.dto";
import { ok, badRequest, created } from "../../utils/response";
export class PermisoController {
    static async list(req, res, next) {
        try {
            const page = parseInt(req.query.page);
            const limit = parseInt(req.query.limit);
            const search = req.query.search?.toString();
            const sortField = req.query.sortField?.toString();
            const sortOrder = req.query.sortOrder === "1" ? 1 : -1;
            const estado = req.query.estado?.toString();
            if (!isNaN(page) && !isNaN(limit)) {
                const result = await PermisoService.list({
                    page,
                    limit,
                    search,
                    sortField,
                    sortOrder,
                    estado,
                });
                ok(res, result, "Permisos obtenidos");
            }
            else {
                const permisos = await PermisoService.getAll({
                    search,
                    sortField,
                    sortOrder,
                    estado,
                });
                ok(res, permisos, "Permisos obtenidos exitosamente");
            }
        }
        catch (error) {
            next(error);
        }
    }
    static async create(req, res, next) {
        try {
            const data = createPermisoDto.parse(req.body);
            const permiso = await PermisoService.create(data, req.user?.id);
            created(res, permiso, "Permiso creado exitosamente");
        }
        catch (error) {
            if (error.message === "El permiso ya existe") {
                badRequest(res, error.message);
            }
            else {
                next(error);
            }
        }
    }
    static async update(req, res, next) {
        try {
            const id = req.params.id;
            const data = updatePermisoDto.parse(req.body);
            const permiso = await PermisoService.update(id, data, req.user?.id);
            ok(res, permiso, "Permiso actualizado exitosamente");
        }
        catch (error) {
            if (error.message === "Permiso no encontrado" ||
                error.message === "Ya existe otro permiso con ese nombre") {
                badRequest(res, error.message);
            }
            else {
                next(error);
            }
        }
    }
    static async delete(req, res, next) {
        try {
            const id = req.params.id;
            await PermisoService.delete(id);
            ok(res, null, "Permiso eliminado exitosamente");
        }
        catch (error) {
            if (error.message === "Permiso no encontrado") {
                badRequest(res, error.message);
            }
            else {
                next(error);
            }
        }
    }
    static async bulkDisable(req, res, next) {
        try {
            const { ids } = bulkDisableDto.parse(req.body);
            await PermisoService.bulkDisable(ids);
            ok(res, null, "Permisos deshabilitados exitosamente");
        }
        catch (error) {
            badRequest(res, error.message);
        }
    }
}
