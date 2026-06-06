import { SesionService } from "../../modules/sesiones/sesion.service";
export class SesionController {
    static async listar(req, res) {
        try {
            const result = await SesionService.listar({
                activas: req.query.activas === "true" ? true : undefined,
                usuarioId: req.query.usuarioId,
                ip: req.query.ip,
                desde: req.query.desde,
                hasta: req.query.hasta,
                page: parseInt(req.query.page) || 1,
                limit: parseInt(req.query.limit) || 20,
            });
            res.json({ success: true, data: result });
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : "Error al listar sesiones";
            res.status(500).json({ success: false, message: msg });
        }
    }
    static async listarActivas(req, res) {
        try {
            const sesiones = await SesionService.listarActivas();
            res.json({ success: true, data: sesiones });
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : "Error al listar sesiones activas";
            res.status(500).json({ success: false, message: msg });
        }
    }
    static async obtenerPorId(req, res) {
        try {
            const sesion = await SesionService.obtenerPorId(req.params.id);
            if (!sesion) {
                res.status(404).json({ success: false, message: "Sesión no encontrada" });
                return;
            }
            res.json({ success: true, data: sesion });
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : "Error al obtener sesión";
            res.status(500).json({ success: false, message: msg });
        }
    }
    static async finalizarSesion(req, res) {
        try {
            const result = await SesionService.finalizarSesion(req.params.id);
            res.json({ success: true, data: result, message: "Sesión finalizada" });
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : "Error al finalizar sesión";
            if (msg === "Sesión no encontrada") {
                res.status(404).json({ success: false, message: msg });
                return;
            }
            res.status(500).json({ success: false, message: msg });
        }
    }
    static async suscribirSSE(req, res) {
        res.writeHead(200, {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache",
            Connection: "keep-alive",
            "X-Accel-Buffering": "no",
        });
        res.write("data: {\"type\":\"connected\"}\n\n");
        const { emitter, cleanup } = await SesionService.suscripcionSSE();
        const onNuevas = (sesiones) => {
            try {
                res.write(`data: ${JSON.stringify({ type: "nuevas", sesiones })}\n\n`);
            }
            catch { }
        };
        const onFinalizadas = (sesiones) => {
            try {
                res.write(`data: ${JSON.stringify({ type: "finalizadas", sesiones })}\n\n`);
            }
            catch { }
        };
        emitter.on("nuevasSesiones", onNuevas);
        emitter.on("sesionesFinalizadas", onFinalizadas);
        req.on("close", () => {
            emitter.off("nuevasSesiones", onNuevas);
            emitter.off("sesionesFinalizadas", onFinalizadas);
            cleanup();
        });
    }
}
