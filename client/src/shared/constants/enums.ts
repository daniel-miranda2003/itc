export const DIA_LABEL: Record<string, string> = {
  LUNES: "Lun",
  MARTES: "Mar",
  MIERCOLES: "Mié",
  JUEVES: "Jue",
  VIERNES: "Vie",
  SABADO: "Sáb",
  DOMINGO: "Dom",
};

export const DIA_FULL: Record<string, string> = {
  LUNES: "Lunes",
  MARTES: "Martes",
  MIERCOLES: "Miércoles",
  JUEVES: "Jueves",
  VIERNES: "Viernes",
  SABADO: "Sábado",
  DOMINGO: "Domingo",
};

export const TURNO_LABEL: Record<string, string> = {
  MANANA: "Mañana",
  TARDE: "Tarde",
  NOCHE: "Noche",
};

export const TURNO_COLOR: Record<string, string> = {
  MANANA:
    "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300",
  TARDE:
    "bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300",
  NOCHE:
    "bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300",
};

export const TURNO_ICON: Record<string, string> = {
  MANANA: "🌅",
  TARDE: "☀️",
  NOCHE: "🌙",
};

export const GENERO_LABEL: Record<string, string> = {
  MASCULINO: "Masculino",
  FEMENINO: "Femenino",
  OTRO: "Otro",
};

export const TIPO_PAGO_LABEL: Record<string, string> = {
  CONTADO: "Al contado",
  MENSUAL: "Mensual",
};

export const TIPO_ACTIVIDAD_LABEL: Record<string, string> = {
  EXAMEN: "Examen",
  PRACTICA: "Práctica",
  TAREA: "Tarea",
  PROYECTO: "Proyecto",
  OTRO: "Otro",
};

export const ROWS_PER_PAGE_OPTIONS = [5, 10, 20, 50] as const;
export type RowsPerPageOption = (typeof ROWS_PER_PAGE_OPTIONS)[number];
