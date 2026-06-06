import { createModalidadDto, updateModalidadDto, bulkDisableDto, } from "../../modules/modalidades/modalidad.dto";
import { ModalidadService } from "../../modules/modalidades/modalidad.service";
import { ok, badRequest } from "../../utils/response";
export class ModalidadController {
    static async getAll(req, res, next) {
        try {
            const search = req.query.search?.toString();
            const sortField = req.query.sortField?.toString();
            const sortOrder = req.query.sortOrder === "1" ? 1 : -1;
            const estado = req.query.estado?.toString();
            const result = await ModalidadService.getAll({
                search,
                sortField,
                sortOrder,
                estado,
            });
            ok(res, result, "Modalidades obtenidas");
        }
        catch (error) {
            next(error);
        }
    }
    static async create(req, res, next) {
        try {
            const data = createModalidadDto.parse(req.body);
            const result = await ModalidadService.create(data, req.user?.id);
            ok(res, result, "Modalidad creada exitosamente");
        }
        catch (error) {
            if (error.message === "La modalidad ya existe") {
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
            const data = updateModalidadDto.parse(req.body);
            const result = await ModalidadService.update(id, data, req.user?.id);
            ok(res, result, "Modalidad actualizada exitosamente");
        }
        catch (error) {
            badRequest(res, error.message);
        }
    }
    static async bulkDisable(req, res, next) {
        try {
            const { ids } = bulkDisableDto.parse(req.body);
            await ModalidadService.bulkDisable(ids);
            ok(res, null, "Modalidades deshabilitadas exitosamente");
        }
        catch (error) {
            badRequest(res, error.message);
        }
    }
}
