import { z } from "zod";
export const paraleloIdParam = z.object({
    paraleloId: z.string().uuid("ID de paralelo inválido"),
});
export const asistenciaQueryDto = z.object({
    fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha debe tener formato YYYY-MM-DD"),
});
export const registroAsistenciaDto = z.object({
    estudianteId: z.string().uuid(),
    estadoAsistencia: z.enum(["PRESENTE", "AUSENTE", "LICENCIA", "TARDE"]),
    justificacion: z.string().max(500).optional(),
});
export const asistenciasBatchDto = z.object({
    fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha debe tener formato YYYY-MM-DD"),
    registros: z.array(registroAsistenciaDto).min(1, "Debe haber al menos un registro"),
});
