import { Request, Response } from "express";
import { AuditoriaService } from "@/modules/auditoria/auditoria.service";

export class AuditoriaController {
  static async listar(req: Request, res: Response) {
    try {
      const result = await AuditoriaService.listar({
        metodo: req.query.metodo as string | undefined,
        accion: req.query.accion as string | undefined,
        usuarioId: req.query.usuarioId as string | undefined,
        ruta: req.query.ruta as string | undefined,
        desde: req.query.desde as string | undefined,
        hasta: req.query.hasta as string | undefined,
        page: parseInt(req.query.page as string) || 1,
        limit: parseInt(req.query.limit as string) || 50,
      });
      res.json({ success: true, data: result });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Error al listar eventos de auditoría";
      res.status(500).json({ success: false, message: msg });
    }
  }

  static async obtenerPorId(req: Request, res: Response) {
    try {
      const evento = await AuditoriaService.obtenerPorId(req.params.id as string);
      if (!evento) {
        res.status(404).json({ success: false, message: "Evento no encontrado" });
        return;
      }
      res.json({ success: true, data: evento });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Error al obtener evento de auditoría";
      res.status(500).json({ success: false, message: msg });
    }
  }

  static async suscribirSSE(req: Request, res: Response) {
    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    });

    res.write("data: {\"type\":\"connected\"}\n\n");

    let cleanup: (() => void) | null = null;

    AuditoriaService.suscripcionSSE().then(({ emitter, cleanup: c }) => {
      cleanup = c;

      const onEvento = (evento: any) => {
        try {
          res.write(`data: ${JSON.stringify({ type: "evento", evento })}\n\n`);
        } catch (error) {
          console.error("[AuditoriaController] Error escribiendo evento SSE:", error);
        }
      };

      emitter.on("evento", onEvento);

      req.on("close", () => {
        emitter.off("evento", onEvento);
        if (cleanup) cleanup();
      });
    }).catch(() => {
      res.write(`data: ${JSON.stringify({ type: "error", message: "Error al iniciar SSE" })}\n\n`);
    });
  }
}
