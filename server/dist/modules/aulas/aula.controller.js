import { AulaService } from "../../modules/aulas/aula.service";
import { createAulaDto, updateAulaDto, bulkDisableDto, } from "../../modules/aulas/aula.dto";
import { ok, badRequest } from "../../utils/response";
export class AulaController {
    static async getAll(req, res, next) {
        try {
            const search = req.query.search?.toString();
            const sortField = req.query.sortField?.toString();
            const sortOrder = req.query.sortOrder === "1" ? 1 : -1;
            const estado = req.query.estado?.toString();
            const result = await AulaService.getAll({
                search,
                sortField,
                sortOrder,
                estado,
            });
            ok(res, result, "Aulas obtenidas");
        }
        catch (error) {
            next(error);
        }
    }
    static async create(req, res, next) {
        try {
            const data = createAulaDto.parse(req.body);
            const result = await AulaService.create(data, req.user?.id);
            ok(res, result, "Aula creada exitosamente");
        }
        catch (error) {
            if (error.message === "Ya existe un aula con ese código") {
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
            const data = updateAulaDto.parse(req.body);
            const result = await AulaService.update(id, data, req.user?.id);
            ok(res, result, "Aula actualizada exitosamente");
        }
        catch (error) {
            badRequest(res, error.message);
        }
    }
    static async bulkDisable(req, res, next) {
        try {
            const { ids } = bulkDisableDto.parse(req.body);
            await AulaService.bulkDisable(ids);
            ok(res, null, "Aulas deshabilitadas exitosamente");
        }
        catch (error) {
            badRequest(res, error.message);
        }
    }
}
