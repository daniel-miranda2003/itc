import { ref, computed, watch, readonly, onUnmounted } from "vue";
import { useIntervalFn } from "@vueuse/core";
import { useToast } from "primevue/usetoast";
import { dashboardService } from "@/features/dashboard/services/dashboardService";
import type {
  Periodo,
  KpiData,
  DatosAsistenciaSemanal,
  DatosRiesgo,
  DatosRendimientoPorPrograma,
  DatosMatriculaPorPeriodo,
  AlertaDesercion,
  EventoAuditoria,
} from "@/features/dashboard/types/dashboard.types";

export function useDashboard() {
  const toast = useToast();
  const cargando = ref(true);
  const error = ref<string | null>(null);
  const ahora = ref(Date.now());
  const periodos = ref<Periodo[]>([]);
  const periodoSeleccionado = ref<string>("");
  const kpis = ref<KpiData | null>(null);
  const datosAsistencia = ref<DatosAsistenciaSemanal[]>([]);
  const datosRiesgo = ref<DatosRiesgo>({
    sinRiesgo: 0,
    enRiesgo: 0,
    sinPrediccion: 0,
  });
  const datosRendimiento = ref<DatosRendimientoPorPrograma[]>([]);
  const datosMatriculas = ref<DatosMatriculaPorPeriodo[]>([]);
  const alertasDesercion = ref<AlertaDesercion[]>([]);
  const actividadReciente = ref<EventoAuditoria[]>([]);
  const periodoActual = computed(() =>
    periodos.value.find((p) => p.id === periodoSeleccionado.value),
  );

  async function cargarPeriodos() {
    try {
      const res = await dashboardService.listarPeriodos();
      if (res.success) {
        periodos.value = res.data;
        const activo = res.data.find((p: Periodo) => p.esActual);
        if (activo) {
          periodoSeleccionado.value = activo.id;
        } else if (res.data.length > 0) {
          periodoSeleccionado.value = res.data[res.data.length - 1].id;
        }
      }
    } catch (err: any) {
      toast.add({
        severity: "error",
        summary: "Error",
        detail:
          err?.response?.data?.message || "Error al cargar periodos académicos",
        life: 5000,
      });
    }
  }

  async function cargarDashboard() {
    cargando.value = true;
    error.value = null;
    try {
      const periodoId = periodoSeleccionado.value || undefined;
      const results = await Promise.allSettled([
        dashboardService.kpis(periodoId),
        dashboardService.asistenciaSemanal(periodoId),
        dashboardService.distribucionRiesgo(periodoId),
        dashboardService.rendimientoProgramas(periodoId),
        dashboardService.matriculasHistorico(),
        dashboardService.alertas(periodoId),
        dashboardService.actividadReciente(),
      ]);

      if (results[0].status === "fulfilled" && results[0].value.success)
        kpis.value = results[0].value.data;
      if (results[1].status === "fulfilled" && results[1].value.success)
        datosAsistencia.value = results[1].value.data;
      if (results[2].status === "fulfilled" && results[2].value.success)
        datosRiesgo.value = results[2].value.data;
      if (results[3].status === "fulfilled" && results[3].value.success)
        datosRendimiento.value = results[3].value.data;
      if (results[4].status === "fulfilled" && results[4].value.success)
        datosMatriculas.value = results[4].value.data;
      if (results[5].status === "fulfilled" && results[5].value.success)
        alertasDesercion.value = results[5].value.data;
      if (results[6].status === "fulfilled" && results[6].value.success)
        actividadReciente.value = results[6].value.data;

      const errores = results.filter((r) => r.status === "rejected");
      if (errores.length > 0) {
        const hsFallos = errores.length;
        toast.add({
          severity: "warn",
          summary: "Carga parcial",
          detail: `${hsFallos} sección(es) no pudieron cargarse`,
          life: 5000,
        });
      }

      reanudarAutoRefresh();
    } catch (err: any) {
      error.value =
        err?.response?.data?.message || "Error al cargar el dashboard";
    } finally {
      cargando.value = false;
    }
  }

  watch(periodoSeleccionado, () => {
    cargarDashboard();
  });

  const { pause: pausarAutoRefresh, resume: reanudarAutoRefresh } =
    useIntervalFn(
      () => {
        cargarDashboard();
      },
      30000,
      { immediate: false },
    );

  useIntervalFn(() => {
    ahora.value = Date.now();
  }, 10000);

  onUnmounted(() => {
    pausarAutoRefresh();
  });

  return {
    periodos: periodos,
    periodoSeleccionado,
    periodoActual,
    ahora: readonly(ahora),
    kpis,
    datosAsistencia,
    datosRiesgo,
    datosRendimiento,
    datosMatriculas,
    alertasDesercion,
    actividadReciente,
    cargando,
    error,
    cargarPeriodos,
    cargarDashboard,
  };
}
