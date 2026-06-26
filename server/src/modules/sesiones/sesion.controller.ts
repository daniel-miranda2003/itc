import { Request, Response } from "express";
import { SesionService } from "@/modules/sesiones/sesion.service";

export class SesionController {
  static async listar(req: Request, res: Response) {
    try {
      const result = await SesionService.listar({
        activas: req.query.activas === "true" ? true : undefined,
        usuarioId: req.query.usuarioId as string | undefined,
        ip: req.query.ip as string | undefined,
        desde: req.query.desde as string | undefined,
        hasta: req.query.hasta as string | undefined,
        page: parseInt(req.query.page as string) || 1,
        limit: parseInt(req.query.limit as string) || 20,
      });
      res.json({ success: true, data: result });
    } catch (error: unknown) {
      const msg =
        error instanceof Error ? error.message : "Error al listar sesiones";
      res.status(500).json({ success: false, message: msg });
    }
  }

  static async listarActivas(req: Request, res: Response) {
    try {
      const sesiones = await SesionService.listarActivas();
      res.json({ success: true, data: sesiones });
    } catch (error: unknown) {
      const msg =
        error instanceof Error
          ? error.message
          : "Error al listar sesiones activas";
      res.status(500).json({ success: false, message: msg });
    }
  }

  static async obtenerPorId(req: Request, res: Response) {
    try {
      const sesion = await SesionService.obtenerPorId(req.params.id as string);
      if (!sesion) {
        res
          .status(404)
          .json({ success: false, message: "Sesión no encontrada" });
        return;
      }
      res.json({ success: true, data: sesion });
    } catch (error: unknown) {
      const msg =
        error instanceof Error ? error.message : "Error al obtener sesión";
      res.status(500).json({ success: false, message: msg });
    }
  }

  static async finalizarSesion(req: Request, res: Response) {
    try {
      const result = await SesionService.finalizarSesion(
        req.params.id as string,
      );
      res.json({ success: true, data: result, message: "Sesión finalizada" });
    } catch (error: unknown) {
      const msg =
        error instanceof Error ? error.message : "Error al finalizar sesión";
      if (msg === "Sesión no encontrada") {
        res.status(404).json({ success: false, message: msg });
        return;
      }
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

    res.write('data: {"type":"connected"}\n\n');

    const { emitter, cleanup } = await SesionService.suscripcionSSE();

    const onNuevas = (sesiones: any[]) => {
      try {
        res.write(`data: ${JSON.stringify({ type: "nuevas", sesiones })}\n\n`);
      } catch {}
    };

    const onFinalizadas = (sesiones: any[]) => {
      try {
        res.write(
          `data: ${JSON.stringify({ type: "finalizadas", sesiones })}\n\n`,
        );
      } catch {}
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
