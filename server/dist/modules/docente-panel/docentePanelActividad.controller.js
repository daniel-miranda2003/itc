import { ActividadService } from "../../modules/docente-panel/docentePanelActividad.service";
import { createActividadDto, updateActividadDto, paraleloIdParam, actividadIdParam } from "../../modules/docente-panel/docentePanelActividad.dto";
import { ok, created, badRequest, notFound } from "../../utils/response";
export class ActividadController {
    static async list(req, res, next) {
        try {
            const user = req.user;
            const { paraleloId } = paraleloIdParam.parse(req.params);
            const data = await ActividadService.listByParalelo(paraleloId, user.id);
            ok(res, data, "Actividades obtenidas");
        }
        catch (error) {
            next(error);
        }
    }
    static async create(req, res, next) {
        try {
            const user = req.user;
            const { paraleloId } = paraleloIdParam.parse(req.params);
            const data = createActividadDto.parse(req.body);
            const result = await ActividadService.create(data, user.id, paraleloId);
            created(res, result, "Actividad creada exitosamente");
        }
        catch (error) {
            if (error.name === "ZodError") {
                return badRequest(res, "Datos inválidos", error.errors);
            }
            next(error);
        }
    }
    static async update(req, res, next) {
        try {
            const user = req.user;
            const { id } = actividadIdParam.parse(req.params);
            const data = updateActividadDto.parse(req.body);
            const result = await ActividadService.update(id, data, user.id);
            ok(res, result, "Actividad actualizada exitosamente");
        }
        catch (error) {
            if (error.name === "ZodError") {
                return badRequest(res, "Datos inválidos", error.errors);
            }
            if (error.message?.includes("no encontrada")) {
                return notFound(res, error.message);
            }
            if (error.message?.includes("acceso")) {
                return badRequest(res, error.message);
            }
            next(error);
        }
    }
    static async delete(req, res, next) {
        try {
            const user = req.user;
            const { id } = actividadIdParam.parse(req.params);
            await ActividadService.delete(id, user.id);
            ok(res, null, "Actividad eliminada exitosamente");
        }
        catch (error) {
            if (error.message?.includes("no encontrada")) {
                return notFound(res, error.message);
            }
            if (error.message?.includes("acceso")) {
                return badRequest(res, error.message);
            }
            next(error);
        }
    }
}
