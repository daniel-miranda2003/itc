import { AuditoriaService } from "../../modules/auditoria/auditoria.service";
export class AuditoriaController {
    static async listar(req, res) {
        try {
            const result = await AuditoriaService.listar({
                metodo: req.query.metodo,
                accion: req.query.accion,
                usuarioId: req.query.usuarioId,
                ruta: req.query.ruta,
                desde: req.query.desde,
                hasta: req.query.hasta,
                page: parseInt(req.query.page) || 1,
                limit: parseInt(req.query.limit) || 50,
            });
            res.json({ success: true, data: result });
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : "Error al listar eventos de auditoría";
            res.status(500).json({ success: false, message: msg });
        }
    }
    static async obtenerPorId(req, res) {
        try {
            const evento = await AuditoriaService.obtenerPorId(req.params.id);
            if (!evento) {
                res.status(404).json({ success: false, message: "Evento no encontrado" });
                return;
            }
            res.json({ success: true, data: evento });
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : "Error al obtener evento de auditoría";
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
        let cleanup = null;
        AuditoriaService.suscripcionSSE().then(({ emitter, cleanup: c }) => {
            cleanup = c;
            const onEvento = (evento) => {
                try {
                    res.write(`data: ${JSON.stringify({ type: "evento", evento })}\n\n`);
                }
                catch {
                    // client disconnected
                }
            };
            emitter.on("evento", onEvento);
            req.on("close", () => {
                emitter.off("evento", onEvento);
                if (cleanup)
                    cleanup();
            });
        }).catch(() => {
            res.write(`data: ${JSON.stringify({ type: "error", message: "Error al iniciar SSE" })}\n\n`);
        });
    }
}
