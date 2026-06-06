import { PeriodoAcademicoService } from "../../modules/periodos-academicos/periodoAcademico.service";
import { createPeriodoAcademicoDto, updatePeriodoAcademicoDto, bulkDisableDto, } from "../../modules/periodos-academicos/periodoAcademico.dto";
import { ok, badRequest } from "../../utils/response";
export class PeriodoAcademicoController {
    static async getAll(req, res, next) {
        try {
            const search = req.query.search?.toString();
            const sortField = req.query.sortField?.toString();
            const sortOrder = req.query.sortOrder === "1" ? 1 : -1;
            const estado = req.query.estado?.toString();
            const result = await PeriodoAcademicoService.getAll({
                search,
                sortField,
                sortOrder,
                estado,
            });
            ok(res, result, "Periodos acadÃ©micos obtenidos");
        }
        catch (error) {
            next(error);
        }
    }
    static async create(req, res, next) {
        try {
            const data = createPeriodoAcademicoDto.parse(req.body);
            const result = await PeriodoAcademicoService.create(data, req.user?.id);
            ok(res, result, "Periodo acadÃ©mico creado exitosamente");
        }
        catch (error) {
            if (error.message === "El periodo acadÃ©mico ya existe") {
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
            const data = updatePeriodoAcademicoDto.parse(req.body);
            const result = await PeriodoAcademicoService.update(id, data, req.user?.id);
            ok(res, result, "Periodo acadÃ©mico actualizado exitosamente");
        }
        catch (error) {
            badRequest(res, error.message);
        }
    }
    static async bulkDisable(req, res, next) {
        try {
            const { ids } = bulkDisableDto.parse(req.body);
            await PeriodoAcademicoService.bulkDisable(ids);
            ok(res, null, "Periodos acadÃ©micos deshabilitados exitosamente");
        }
        catch (error) {
            badRequest(res, error.message);
        }
    }
    static async getActual(req, res, next) {
        try {
            const result = await PeriodoAcademicoService.getActual();
            ok(res, result, "Periodo actual obtenido");
        }
        catch (error) {
            next(error);
        }
    }
    static async setActual(req, res, next) {
        try {
            const { id } = req.params;
            await PeriodoAcademicoService.setActual(id);
            ok(res, null, "Gestión establecida como actual");
        }
        catch (error) {
            const msg = error instanceof Error
                ? error.message
                : "Error al establecer periodo actual";
            badRequest(res, msg);
        }
    }
}
