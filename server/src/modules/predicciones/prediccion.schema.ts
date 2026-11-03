import { z } from "zod";

export const PrediccionEntrenarSchema = z.object({
  tipo: z.literal("entrenar"),
  modeloVersion: z.string().min(1).max(50),
  contaminacion: z.number().min(0).max(0.5),
  umbral: z.number().min(0).max(1),
  timestamp: z.string().datetime(),
});

const RazonSchema = z.object({
  feature: z.string(),
  contribucion: z.number(),
});

const VariablesPredictorasSchema = z.object({
  promedio_notas: z.number().nullable(),
  tendencia_notas: z.number().nullable(),
  notas_bajas_pct: z.number().nullable(),
  desviacion_notas: z.number().nullable(),
  actividades_entregadas_pct: z.number().nullable(),
  asistencia_pct: z.number().nullable(),
  tardanza_pct: z.number().nullable(),
  ausencias_totales: z.number().nullable(),
  inasistencias_ultimas_2_semanas: z.number().nullable(),
  materias_cursadas: z.number().nullable(),
  turno: z.number().nullable(),
  tipo_pago: z.number().nullable(),
  modalidad: z.number().nullable(),
  materias_perdidas: z.number().nullable(),
});

export const PrediccionResultadoSchema = z.object({
  tipo: z.literal("resultado"),
  modeloVersion: z.string().min(1).max(50),
  contaminacion: z.number(),
  umbral: z.number(),
  duracionSegundos: z.number().nonnegative().optional(),
  predicciones: z.array(
    z.object({
      estudianteId: z.string().min(1),
      cursoId: z.string().min(1),
      paraleloId: z.string().optional(),
      puntaje: z.number(),
      riesgo01: z.number().min(0).max(1),
      alerta: z.boolean(),
      razones: z.array(RazonSchema).optional(),
      variables: VariablesPredictorasSchema.optional(),
    }),
  ),
  timestamp: z.string().datetime(),
});

export const MensajePrediccionSchema = z.discriminatedUnion("tipo", [
  PrediccionEntrenarSchema,
  PrediccionResultadoSchema,
]);

export type MensajePrediccion = z.infer<typeof MensajePrediccionSchema>;
export type PrediccionResultado = z.infer<typeof PrediccionResultadoSchema>;
