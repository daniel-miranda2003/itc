import { ref } from "vue";
import { docentePanelService } from "@/modules/docente-panel/services/docentePanelService";
import { useToast } from "primevue/usetoast";
import type {
  ParaleloInfo,
  HorarioAgrupado,
  ParaleloDetalle,
} from "@/modules/docente-panel/types";

export function useDocentePanel() {
  const toast = useToast();
  const paralelos = ref<ParaleloInfo[]>([]);
  const horario = ref<HorarioAgrupado[]>([]);
  const detalleParalelo = ref<ParaleloDetalle | null>(null);
  const loading = ref(false);

  const fetchMisParalelos = async () => {
    loading.value = true;
    try {
      const res = await docentePanelService.misParalelos();
      if (res?.success) paralelos.value = res.data;
    } catch (error: any) {
      toast.add({
        severity: "error",
        summary: "Error",
        detail: error.response?.data?.message || "Error al cargar paralelos",
        life: 3000,
      });
    } finally {
      loading.value = false;
    }
  };

  const fetchMiHorario = async () => {
    loading.value = true;
    try {
      const res = await docentePanelService.miHorario();
      if (res?.success) horario.value = res.data;
    } catch (error: any) {
      toast.add({
        severity: "error",
        summary: "Error",
        detail: error.response?.data?.message || "Error al cargar horario",
        life: 3000,
      });
    } finally {
      loading.value = false;
    }
  };

  const fetchEstudiantesDeParalelo = async (paraleloId: string) => {
    loading.value = true;
    try {
      const res = await docentePanelService.estudiantesDeParalelo(paraleloId);
      if (res?.success) detalleParalelo.value = res.data;
    } catch (error: any) {
      toast.add({
        severity: "error",
        summary: "Error",
        detail: error.response?.data?.message || "Error al cargar estudiantes",
        life: 3000,
      });
    } finally {
      loading.value = false;
    }
  };

  return {
    paralelos,
    horario,
    detalleParalelo,
    loading,
    fetchMisParalelos,
    fetchMiHorario,
    fetchEstudiantesDeParalelo,
  };
}
