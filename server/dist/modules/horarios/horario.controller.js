import { HorarioService } from "../../modules/horarios/horario.service";
import { horarioBodyDto, disponibilidadQueryDto, } from "../../modules/horarios/horario.dto";
export class HorarioController {
    static async listar(req, res) {
        try {
            const cursoId = req.params["cursoId"];
            const data = await HorarioService.listarPorCurso(cursoId);
            res.json({ success: true, data });
        }
        catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    }
    static async crear(req, res) {
        try {
            const cursoId = req.params["cursoId"];
            const body = horarioBodyDto.parse(req.body);
            const horario = await HorarioService.crear(cursoId, body, req.user?.id);
            res
                .status(201)
                .json({ success: true, data: horario, message: "Horario creado" });
        }
        catch (err) {
            if (err.name === "ZodError") {
                return res
                    .status(400)
                    .json({ success: false, message: "Validación", errors: err.errors });
            }
            if (err.status === 409) {
                return res
                    .status(409)
                    .json({ success: false, message: err.message, detalle: err.detalle });
            }
            res.status(500).json({ success: false, message: err.message });
        }
    }
    static async actualizar(req, res) {
        try {
            const cursoId = req.params["cursoId"];
            const horarioId = req.params["horarioId"];
            const body = horarioBodyDto.parse(req.body);
            const horario = await HorarioService.actualizar(cursoId, horarioId, body, req.user?.id);
            res.json({
                success: true,
                data: horario,
                message: "Horario actualizado",
            });
        }
        catch (err) {
            if (err.name === "ZodError") {
                return res
                    .status(400)
                    .json({ success: false, message: "Validación", errors: err.errors });
            }
            if (err.status === 409) {
                return res
                    .status(409)
                    .json({ success: false, message: err.message, detalle: err.detalle });
            }
            const status = err.message?.includes("no encontrado") ? 404 : 500;
            res.status(status).json({ success: false, message: err.message });
        }
    }
    static async eliminar(req, res) {
        try {
            const cursoId = req.params["cursoId"];
            const horarioId = req.params["horarioId"];
            const result = await HorarioService.eliminar(cursoId, horarioId, req.user?.id);
            res.json({ success: true, data: result, message: "Horario eliminado" });
        }
        catch (err) {
            const status = err.message?.includes("no encontrado") ? 404 : 500;
            res.status(status).json({ success: false, message: err.message });
        }
    }
    static async disponibilidad(req, res) {
        try {
            const query = disponibilidadQueryDto.parse(req.query);
            const data = await HorarioService.disponibilidadAulas(query);
            res.json({ success: true, data });
        }
        catch (err) {
            if (err.name === "ZodError") {
                const detail = err.errors
                    .map((e) => `${e.path.join(".")}: ${e.message}`)
                    .join(", ");
                return res.status(400).json({
                    success: false,
                    message: `Validación: ${detail}`,
                    errors: err.errors,
                });
            }
            res.status(500).json({ success: false, message: err.message });
        }
    }
}
