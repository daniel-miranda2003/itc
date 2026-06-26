export interface Backup {
  id: string;
  nombre: string;
  tipo: "FULL" | "INCREMENTAL";
  tamano: number;
  tamanoFormateado: string;
  ruta: string;
  comprimido: boolean;
  estado: "COMPLETED" | "FAILED" | "IN_PROGRESS";
  errorMensaje?: string | null;
  sha256?: string | null;
  tablas: number;
  creadoEn: string;
  actualizadoEn: string;
  creadoPorUser?: {
    id: string;
    nombreUsuario: string;
  } | null;
}

export interface BackupListResponse {
  backups: Backup[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
