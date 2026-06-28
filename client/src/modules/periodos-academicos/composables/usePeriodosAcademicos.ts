import { watch, ref, reactive } from "vue";
import { periodoAcademicoService } from "@/modules/periodos-academicos/services/periodoAcademicoService";
import { useToast } from "primevue/usetoast";
import type { PeriodoAcademico } from "@/modules/periodos-academicos/types";

export function usePeriodosAcademicos() {
  const toast = useToast();
  const items = ref<PeriodoAcademico[]>([]);
  const loading = ref(false);

  const lazyParams = reactive({
    sortField: undefined as string | undefined,
    sortOrder: undefined as number | undefined,
    filters: {
      global: { value: null as string | null, matchMode: "contains" },
      estado: undefined as any,
    },
  });

  const fetchItems = async () => {
    loading.value = true;
    try {
      const response = await periodoAcademicoService.getAll(
        lazyParams.filters.global.value ?? undefined,
        lazyParams.sortField,
        lazyParams.sortOrder,
        lazyParams.filters.estado,
      );
      const apiData = response.data as any;
      if (
        apiData &&
        apiData.success &&
        apiData.data &&
        Array.isArray(apiData.data.periodos)
      ) {
        items.value = apiData.data.periodos;
      } else if (apiData && Array.isArray(apiData.data)) {
        items.value = apiData.data;
      } else if (Array.isArray(apiData)) {
        items.value = apiData;
      } else {
        items.value = [];
      }
    } catch (error: any) {
      toast.add({
        severity: "error",
        summary: "Error",
        detail:
          error.response?.data?.message ||
          "Error al cargar periodos académicos",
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
    fetchItems();
  };

  const onSort = (event: SortEvent) => {
    if (
      lazyParams.sortField === event.sortField &&
      lazyParams.sortOrder === event.sortOrder
    )
      return;
    lazyParams.sortField = event.sortField;
    lazyParams.sortOrder = event.sortOrder;
    fetchItems();
  };

  watch(
    () => lazyParams.filters,
    () => onFilter(),
    { deep: true },
  );

  fetchItems();

  return {
    items,
    loading,
    lazyParams,
    fetchItems,
    onFilter,
    onSort,
  };
}
