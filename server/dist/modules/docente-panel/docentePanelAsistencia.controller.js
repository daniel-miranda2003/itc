import { AsistenciaService } from "../../modules/docente-panel/docentePanelAsistencia.service";
import { paraleloIdParam, asistenciaQueryDto, asistenciasBatchDto } from "../../modules/docente-panel/docentePanelAsistencia.dto";
import { ok, badRequest } from "../../utils/response";
export class AsistenciaController {
    static async list(req, res, next) {
        try {
            const user = req.user;
            const { paraleloId } = paraleloIdParam.parse(req.params);
            const { fecha } = asistenciaQueryDto.parse(req.query);
            const data = await AsistenciaService.listarAsistencias(paraleloId, fecha, user.id);
            ok(res, data, "Asistencias obtenidas");
        }
        catch (error) {
            if (error.name === "ZodError") {
                return badRequest(res, "Parámetros inválidos", error.errors);
            }
            if (error.message?.includes("No hay clases") || error.message?.includes("no tiene horarios")) {
                return badRequest(res, error.message);
            }
            next(error);
        }
    }
    static async save(req, res, next) {
        try {
            const user = req.user;
            const { paraleloId } = paraleloIdParam.parse(req.params);
            const data = asistenciasBatchDto.parse(req.body);
            const result = await AsistenciaService.guardarAsistencias(paraleloId, data, user.id);
            ok(res, result, "Asistencias guardadas correctamente");
        }
        catch (error) {
            if (error.name === "ZodError") {
                return badRequest(res, "Datos inválidos", error.errors);
            }
            if (error.message?.includes("No hay clases") || error.message?.includes("no tiene horarios")) {
                return badRequest(res, error.message);
            }
            next(error);
        }
    }
    static async diasClase(req, res, next) {
        try {
            const { paraleloId } = paraleloIdParam.parse(req.params);
            const data = await AsistenciaService.obtenerDiasClase(paraleloId);
            ok(res, data, "Días de clase obtenidos");
        }
        catch (error) {
            next(error);
        }
    }
}
