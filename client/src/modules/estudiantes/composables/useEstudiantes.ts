import { watch, ref, reactive } from "vue";
import { estudianteService } from "@/modules/estudiantes/services/estudianteService";
import { useToast } from "primevue/usetoast";
import type { Estudiante } from "@/modules/estudiantes/types";

export function useEstudiantes() {
  const toast = useToast();
  const estudiantes = ref<Estudiante[]>([]);
  const loading = ref(false);
  const isTableView = ref(true);

  const lazyParams = reactive({
    sortField: undefined as string | undefined,
    sortOrder: undefined as number | undefined,
    filters: {
      global: { value: null as string | null, matchMode: "contains" },
      estado: undefined as any,
    },
  });

  const fetchEstudiantes = async () => {
    loading.value = true;
    try {
      const response = await estudianteService.getAll(
        lazyParams.filters.global.value ?? undefined,
        lazyParams.sortField,
        lazyParams.sortOrder,
        lazyParams.filters.estado,
      );
      if (response?.success && Array.isArray(response.data)) {
        estudiantes.value = response.data;
      } else if (Array.isArray(response)) {
        estudiantes.value = response;
      } else {
        estudiantes.value = [];
      }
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

  interface SortEvent {
    sortField: string | undefined;
    sortOrder: number | undefined;
  }

  const onFilter = () => {
    fetchEstudiantes();
  };

  const onSort = (event: SortEvent) => {
    if (
      lazyParams.sortField === event.sortField &&
      lazyParams.sortOrder === event.sortOrder
    )
      return;
    lazyParams.sortField = event.sortField;
    lazyParams.sortOrder = event.sortOrder;
    fetchEstudiantes();
  };

  watch(
    () => lazyParams.filters,
    () => onFilter(),
    { deep: true },
  );

  fetchEstudiantes();

  return {
    estudiantes,
    loading,
    lazyParams,
    isTableView,
    fetchEstudiantes,
    onFilter,
    onSort,
  };
}
