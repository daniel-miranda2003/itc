import { createProgramaDto, updateProgramaDto, bulkDisableDto, } from "../../modules/programas/programa.dto";
import { ProgramaService } from "../../modules/programas/programa.service";
import { ok, badRequest } from "../../utils/response";
export class ProgramaController {
    static async getAll(req, res, next) {
        try {
            const search = req.query.search?.toString();
            const sortField = req.query.sortField?.toString();
            const sortOrder = req.query.sortOrder === "1" ? 1 : -1;
            const estado = req.query.estado?.toString();
            const programas = await ProgramaService.getAll({ search, sortField, sortOrder, estado });
            ok(res, programas, "Programas obtenidos");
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
            const sortField = req.query.sortField?.toString();
            const sortOrder = req.query.sortOrder === "1" ? 1 : -1;
            const estado = req.query.estado?.toString();
            const result = await ProgramaService.list({
                page,
                limit,
                search,
                sortField,
                sortOrder,
                estado,
            });
            ok(res, result, "Programas obtenidos");
        }
        catch (error) {
            next(error);
        }
    }
    static async create(req, res, next) {
        try {
            const data = createProgramaDto.parse(req.body);
            const result = await ProgramaService.create(data, req.user?.id);
            ok(res, result, "Programa creado exitosamente");
        }
        catch (error) {
            if (error.message === "Ya existe un programa con ese nombre" ||
                error.message === "Ya existe un programa con ese código") {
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
            const data = updateProgramaDto.parse(req.body);
            const result = await ProgramaService.update(id, data, req.user?.id);
            ok(res, result, "Programa actualizado exitosamente");
        }
        catch (error) {
            badRequest(res, error.message);
        }
    }
    static async bulkDisable(req, res, next) {
        try {
            const { ids } = bulkDisableDto.parse(req.body);
            await ProgramaService.bulkDisable(ids);
            ok(res, null, "Programas deshabilitados exitosamente");
        }
        catch (error) {
            badRequest(res, error.message);
        }
    }
}
