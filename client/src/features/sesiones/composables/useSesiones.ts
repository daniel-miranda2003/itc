import { ref, computed, readonly, onUnmounted, watch } from "vue";
import { useToast } from "primevue/usetoast";
import { sesionService } from "@/features/sesiones/services/sesionService";
import { useEventSource } from "@/shared/composables/useEventSource";
import { env } from "@/core/config/env";
import type {
  Sesion,
  PaginatedSesiones,
  FiltrosSesion,
} from "@/features/sesiones/types/sesion.types";

export function useSesiones() {
  const toast = useToast();
  const cargando = ref(true);
  const error = ref<string | null>(null);
  const sesiones = ref<Sesion[]>([]);
  const sesionesActivas = ref<Sesion[]>([]);
  const total = ref(0);
  const totalPages = ref(0);
  const page = ref(1);
  const limit = ref(20);
  const filtros = ref<FiltrosSesion>({});
  const sesionSeleccionada = ref<Sesion | null>(null);
  const dialogoDetalle = ref(false);
  const dialogoFinalizar = ref(false);
  const soloActivas = ref(false);

  const sse = useEventSource(`${env.apiBaseUrl}/sesiones/sse`, (msg) => {
    if (msg.type === "nuevas") {
      const nuevas = msg.sesiones as Sesion[];
      for (const s of nuevas) {
        sesiones.value.unshift(s);
        sesionesActivas.value.unshift(s);
        total.value++;
      }
    }
    if (msg.type === "finalizadas") {
      const finalizadas = msg.sesiones as Sesion[];
      for (const s of finalizadas) {
        const idx = sesiones.value.findIndex((x) => x.id === s.id);
        if (idx !== -1) sesiones.value[idx] = s;
        const idx2 = sesionesActivas.value.findIndex((x) => x.id === s.id);
        if (idx2 !== -1) sesionesActivas.value.splice(idx2, 1);
      }
    }
  });

  const sesionesMostradas = computed(() => {
    if (soloActivas.value) return sesionesActivas.value;
    return sesiones.value;
  });

  async function cargar(pagina?: number) {
    cargando.value = true;
    error.value = null;
    try {
      const result: PaginatedSesiones = await sesionService.listar({
        ...filtros.value,
        page: pagina ?? page.value,
        limit: limit.value,
      });
      sesiones.value = result.sesiones;
      total.value = result.total;
      totalPages.value = result.totalPages;
      page.value = result.page;
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Error al cargar sesiones";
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

  async function cargarActivas() {
    try {
      sesionesActivas.value = await sesionService.listarActivas();
    } catch {
      // ignore - activas is secondary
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

  function limpiarFiltros() {
    filtros.value = {};
    buscar();
  }

  async function verDetalle(id: string) {
    try {
      const sesion = await sesionService.obtenerPorId(id);
      if (sesion) {
        sesionSeleccionada.value = sesion;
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
    sesionSeleccionada.value = null;
  }

  watch(dialogoDetalle, (val) => {
    if (!val) {
      sesionSeleccionada.value = null;
    }
  });

  function confirmarFinalizar(sesion: Sesion) {
    sesionSeleccionada.value = sesion;
    dialogoFinalizar.value = true;
  }

  async function finalizarSesion() {
    if (!sesionSeleccionada.value) return;
    try {
      await sesionService.finalizarSesion(sesionSeleccionada.value.id);
      toast.add({
        severity: "success",
        summary: "Sesión finalizada",
        detail: `Sesión de ${sesionSeleccionada.value.usuario.nombreUsuario} finalizada`,
        life: 4000,
      });
      dialogoFinalizar.value = false;
      sesionSeleccionada.value = null;
      await cargar(page.value);
      await cargarActivas();
    } catch (e) {
      toast.add({
        severity: "error",
        summary: "Error",
        detail: e instanceof Error ? e.message : "Error al finalizar sesión",
        life: 5000,
      });
    }
  }

  function cancelarFinalizar() {
    dialogoFinalizar.value = false;
    sesionSeleccionada.value = null;
  }

  function toggleActivas() {
    soloActivas.value = !soloActivas.value;
  }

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
    sesiones: readonly(sesionesMostradas),
    sesionesActivas: readonly(sesionesActivas),
    total: readonly(total),
    totalPages: readonly(totalPages),
    page: readonly(page),
    limit: readonly(limit),
    filtros,
    sesionSeleccionada,
    dialogoDetalle,
    dialogoFinalizar,
    soloActivas,
    cargando: readonly(cargando),
    error: readonly(error),
    conectado: sse.conectado,
    cargar,
    cargarActivas,
    buscar,
    cambiarPagina,
    limpiarFiltros,
    verDetalle,
    cerrarDetalle,
    confirmarFinalizar,
    finalizarSesion,
    cancelarFinalizar,
    toggleActivas,
    iniciarSSE,
    detenerSSE,
  };
}
