import { Request, Response } from "express";
import { z } from "zod";
import { ReporteService } from "@/modules/reportes/reporte.service";

const periodoIdSchema = z.string().uuid("periodoId debe ser un UUID válido");

export class ReporteController {
  static async getPeriodos(req: Request, res: Response) {
    try {
      const data = await ReporteService.obtenerPeriodos();
      res.json({ success: true, data });
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "Error al obtener periodos";
      res.status(500).json({ success: false, message: msg });
    }
  }

  static async getCursosByPeriodo(req: Request, res: Response) {
    try {
      const { periodoId } = req.query as Record<string, string>;
      periodoIdSchema.parse(periodoId);
      const data = await ReporteService.obtenerCursosByPeriodo(periodoId);
      res.json({ success: true, data });
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "Error al obtener cursos";
      res.status(400).json({ success: false, message: msg });
    }
  }

  static async getParalelosByCurso(req: Request, res: Response) {
    try {
      const { cursoId } = req.query as Record<string, string>;
      z.string().uuid().parse(cursoId);
      const data = await ReporteService.obtenerParalelosByCurso(cursoId);
      res.json({ success: true, data });
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "Error al obtener paralelos";
      res.status(400).json({ success: false, message: msg });
    }
  }

  static async getParalelosByPeriodo(req: Request, res: Response) {
    try {
      const { periodoId } = req.query as Record<string, string>;
      periodoIdSchema.parse(periodoId);
      const data = await ReporteService.obtenerParalelosByPeriodo(periodoId);
      res.json({ success: true, data });
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "Error al obtener paralelos";
      res.status(400).json({ success: false, message: msg });
    }
  }

  static async getMatriculados(req: Request, res: Response) {
    try {
      const { periodoId, cursoId, paraleloId, estado } = req.query as Record<
        string,
        string
      >;
      periodoIdSchema.parse(periodoId);
      const result = await ReporteService.obtenerMatriculados({
        periodoId,
        cursoId: cursoId || undefined,
        paraleloId: paraleloId || undefined,
        estado: estado || undefined,
        usuarioNombre: (req.user as any)?.nombreUsuario,
      });
      res.json({ success: true, ...result });
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "Error al generar reporte";
      res.status(400).json({ success: false, message: msg });
    }
  }

  static async getAsistenciaConsolidada(req: Request, res: Response) {
    try {
      const { paraleloId, periodoId, fechaDesde, fechaHasta } =
        req.query as Record<string, string>;
      z.string().uuid().parse(paraleloId);
      const result = await ReporteService.obtenerAsistenciaConsolidada({
        paraleloId,
        periodoId: periodoId || undefined,
        fechaDesde: fechaDesde || undefined,
        fechaHasta: fechaHasta || undefined,
        usuarioNombre: (req.user as any)?.nombreUsuario,
      });
      res.json({ success: true, ...result });
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "Error al generar reporte";
      res.status(400).json({ success: false, message: msg });
    }
  }

  static async getCalificacionesFinales(req: Request, res: Response) {
    try {
      const { paraleloId } = req.query as Record<string, string>;
      z.string().uuid().parse(paraleloId);
      const result = await ReporteService.obtenerCalificacionesFinales({
        paraleloId,
        usuarioNombre: (req.user as any)?.nombreUsuario,
      });
      res.json({ success: true, ...result });
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "Error al generar reporte";
      res.status(400).json({ success: false, message: msg });
    }
  }

  static async getDocentesPorPeriodo(req: Request, res: Response) {
    try {
      const { periodoId } = req.query as Record<string, string>;
      periodoIdSchema.parse(periodoId);
      const result = await ReporteService.obtenerDocentesPorPeriodo({
        periodoId,
        usuarioNombre: (req.user as any)?.nombreUsuario,
      });
      res.json({ success: true, ...result });
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "Error al generar reporte";
      res.status(400).json({ success: false, message: msg });
    }
  }

  static async getResumenEjecutivo(req: Request, res: Response) {
    try {
      const { periodoId } = req.query as Record<string, string>;
      periodoIdSchema.parse(periodoId);
      const result = await ReporteService.obtenerResumenEjecutivo({
        periodoId,
        usuarioNombre: (req.user as any)?.nombreUsuario,
      });
      res.json({ success: true, ...result });
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "Error al generar reporte";
      res.status(400).json({ success: false, message: msg });
    }
  }

  static async getRiesgoPdf(req: Request, res: Response) {
    try {
      const { periodoId } = req.query as Record<string, string>;
      periodoIdSchema.parse(periodoId);

      const pdfBuffer = await ReporteService.generarPdfRiesgo(periodoId);

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="riesgo-desercion-${periodoId.slice(0, 8)}.pdf"`,
      );
      res.setHeader("Content-Length", pdfBuffer.length);
      res.end(pdfBuffer);
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "Error al generar PDF";
      res.status(400).json({ success: false, message: msg });
    }
  }
}
