import { ref, readonly, watch, onUnmounted } from "vue";
import { useToast } from "primevue/usetoast";
import { auditoriaService } from "@/features/auditoria/services/auditoriaService";
import { useEventSource } from "@/shared/composables/useEventSource";
import { env } from "@/core/config/env";
import type {
  EventoAuditoria as EventoAuditoriaType,
  PaginatedAuditoria,
  FiltrosAuditoria,
} from "@/features/auditoria/types/auditoria.types";

export function useAuditoria() {
  const toast = useToast();
  const cargando = ref(true);
  const error = ref<string | null>(null);
  const eventos = ref<EventoAuditoriaType[]>([]);
  const total = ref(0);
  const totalPages = ref(0);
  const page = ref(1);
  const limit = ref(10);
  const filtros = ref<FiltrosAuditoria>({});
  const eventoSeleccionado = ref<EventoAuditoriaType | null>(null);
  const dialogoDetalle = ref(false);

  const sse = useEventSource(`${env.apiBaseUrl}/auditoria/sse`, (msg) => {
    if (msg.type === "evento") {
      const evento = msg.evento as EventoAuditoriaType;
      eventos.value.unshift(evento);
      total.value++;
    }
  });

  async function cargar(pagina?: number) {
    cargando.value = true;
    error.value = null;
    try {
      const result: PaginatedAuditoria = await auditoriaService.listar({
        ...filtros.value,
        page: pagina ?? page.value,
        limit: limit.value,
      });
      eventos.value = result.eventos;
      total.value = result.total;
      totalPages.value = result.totalPages;
      page.value = result.page;
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Error al cargar auditoría";
      error.value = msg;
      toast.add({
        severity: "error",
        summary: "Error",
        detail: msg,
        life: 5000,
      });
    } finally {
      cargando.value = false;
    }
  }

  function buscar() {
    page.value = 1;
    cargar(1);
  }

  function cambiarPagina(pagina: number) {
    page.value = pagina;
    cargar(pagina);
  }

  function cambiarLimite(nuevoLimite: number) {
    limit.value = nuevoLimite;
    page.value = 1;
    cargar(1);
  }

  function limpiarFiltros() {
    filtros.value = {};
    buscar();
  }

  async function verDetalle(id: string) {
    try {
      const evento = await auditoriaService.obtenerPorId(id);
      if (evento) {
        eventoSeleccionado.value = evento;
        dialogoDetalle.value = true;
      }
    } catch (e) {
      toast.add({
        severity: "error",
        summary: "Error",
        detail: e instanceof Error ? e.message : "Error al obtener detalle",
        life: 5000,
      });
    }
  }

  function cerrarDetalle() {
    dialogoDetalle.value = false;
    eventoSeleccionado.value = null;
  }

  watch(dialogoDetalle, (val) => {
    if (!val) {
      eventoSeleccionado.value = null;
    }
  });

  function iniciarSSE() {
    sse.conectar();
  }

  function detenerSSE() {
    sse.desconectar();
  }

  onUnmounted(() => {
    sse.desconectar();
  });

  return {
    eventos: readonly(eventos),
    total: readonly(total),
    totalPages: readonly(totalPages),
    page: readonly(page),
    limit: readonly(limit),
    filtros,
    eventoSeleccionado,
    dialogoDetalle,
    cargando: readonly(cargando),
    error: readonly(error),
    conectado: sse.conectado,
    cargar,
    buscar,
    cambiarPagina,
    cambiarLimite,
    limpiarFiltros,
    verDetalle,
    cerrarDetalle,
    iniciarSSE,
    detenerSSE,
  };
}
