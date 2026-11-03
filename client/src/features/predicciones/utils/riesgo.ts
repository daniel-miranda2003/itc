import type {
  NivelRiesgo,
  PrediccionEstudiante,
  RazonShap,
  VariablesPredictoras,
} from "@/features/dashboard/types/dashboard.types";

export const NIVELES_RIESGO: Array<{
  key: NivelRiesgo;
  label: string;
  color: string;
  badge: string;
  bar: string;
  text: string;
  accion: string;
}> = [
  {
    key: "sinRiesgo",
    label: "Sin Riesgo",
    color: "#94a3b8",
    badge: "bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-500/10 dark:text-slate-300 dark:border-slate-500/20",
    bar: "bg-slate-400",
    text: "text-slate-600 dark:text-slate-300",
    accion: "Sin alerta",
  },
  {
    key: "bajo",
    label: "Bajo",
    color: "#10b981",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20",
    bar: "bg-emerald-500",
    text: "text-emerald-600 dark:text-emerald-400",
    accion: "Sin alerta",
  },
  {
    key: "medio",
    label: "Medio",
    color: "#f59e0b",
    badge: "bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20",
    bar: "bg-amber-500",
    text: "text-amber-600 dark:text-amber-400",
    accion: "Alerta preventiva",
  },
  {
    key: "alto",
    label: "Alto",
    color: "#f97316",
    badge: "bg-orange-50 text-orange-700 border-orange-100 dark:bg-orange-500/10 dark:text-orange-400 dark:border-orange-500/20",
    bar: "bg-orange-500",
    text: "text-orange-600 dark:text-orange-400",
    accion: "Intervención prioritaria",
  },
  {
    key: "critico",
    label: "Crítico",
    color: "#ef4444",
    badge: "bg-red-50 text-red-700 border-red-100 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20",
    bar: "bg-red-500",
    text: "text-red-600 dark:text-red-400",
    accion: "Intervención urgente",
  },
];

export const NOMBRES_VARIABLES: Record<string, string> = {
  promedio_notas: "Promedio de notas",
  tendencia_notas: "Tendencia de notas",
  notas_bajas_pct: "% Notas bajas",
  desviacion_notas: "Desviación de notas",
  actividades_entregadas_pct: "% Actividades entregadas",
  asistencia_pct: "Asistencia",
  tardanza_pct: "% Tardanzas",
  ausencias_totales: "Ausencias totales",
  inasistencias_ultimas_2_semanas: "Faltas últimas 14 días",
  materias_cursadas: "Materias cursadas",
  turno: "Turno",
  tipo_pago: "Tipo de pago",
  modalidad: "Modalidad",
  materias_perdidas: "Materias reprobadas",
};

export const CLAVES_VARIABLES = Object.keys(NOMBRES_VARIABLES) as Array<keyof VariablesPredictoras>;

export function nivelRiesgo(valor: number) {
  if (valor < 0.2) return NIVELES_RIESGO[0];
  if (valor < 0.4) return NIVELES_RIESGO[1];
  if (valor < 0.6) return NIVELES_RIESGO[2];
  if (valor < 0.8) return NIVELES_RIESGO[3];
  return NIVELES_RIESGO[4];
}

export function factoresDetonantes(razones: RazonShap[] | null, limite = 3): RazonShap[] {
  if (!razones) return [];
  return razones
    .filter((razon) => razon.contribucion > 0)
    .sort((a, b) => b.contribucion - a.contribucion)
    .slice(0, limite);
}

export function factorPrincipal(prediccion: PrediccionEstudiante): RazonShap | null {
  return factoresDetonantes(prediccion.razones, 1)[0] ?? prediccion.razones?.[0] ?? null;
}

export function formatoVariable(clave: keyof VariablesPredictoras, valor: number | null): string {
  if (valor === null || !Number.isFinite(valor)) return "Sin datos";
  if (clave === "turno") return ["Mañana", "Tarde", "Noche"][Math.round(valor)] ?? "Sin datos";
  if (clave === "tipo_pago") return Math.round(valor) === 0 ? "Contado" : "Mensual";
  if (clave === "modalidad") return Math.round(valor) === 0 ? "Modular" : "Semestral";
  if (["asistencia_pct", "tardanza_pct", "notas_bajas_pct", "actividades_entregadas_pct"].includes(clave)) {
    return `${valor.toFixed(1)}%`;
  }
  if (["materias_cursadas", "materias_perdidas", "ausencias_totales", "inasistencias_ultimas_2_semanas"].includes(clave)) {
    return Math.round(valor).toString();
  }
  return valor.toFixed(2);
}

export function formatoFecha(valor: string | null): string {
  if (!valor) return "No disponible";
  return new Intl.DateTimeFormat("es-BO", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(valor));
}
