import { watch, ref, reactive } from "vue";
import { docenteService } from "@/modules/docentes/services/docenteService";
import { useToast } from "primevue/usetoast";
import type { Docente } from "@/modules/docentes/types";

export function useDocentes() {
  const toast = useToast();
  const docentes = ref<Docente[]>([]);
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

  const fetchDocentes = async () => {
    loading.value = true;
    try {
      const response = await docenteService.getAll(
        lazyParams.filters.global.value ?? undefined,
        lazyParams.sortField,
        lazyParams.sortOrder,
        lazyParams.filters.estado,
      );
      if (response?.success && Array.isArray(response.data)) {
        docentes.value = response.data;
      } else if (Array.isArray(response)) {
        docentes.value = response;
      } else {
        docentes.value = [];
      }
    } catch (error: any) {
      toast.add({
        severity: "error",
        summary: "Error",
        detail: error.response?.data?.message || "Error al cargar docentes",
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
    fetchDocentes();
  };

  const onSort = (event: SortEvent) => {
    if (
      lazyParams.sortField === event.sortField &&
      lazyParams.sortOrder === event.sortOrder
    )
      return;
    lazyParams.sortField = event.sortField;
    lazyParams.sortOrder = event.sortOrder;
    fetchDocentes();
  };

  watch(
    () => lazyParams.filters,
    () => onFilter(),
    { deep: true },
  );

  fetchDocentes();

  return {
    docentes,
    loading,
    lazyParams,
    isTableView,
    fetchDocentes,
    onFilter,
    onSort,
  };
}
