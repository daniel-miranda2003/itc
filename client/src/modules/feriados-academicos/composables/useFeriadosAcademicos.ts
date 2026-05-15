import { watch, ref, reactive } from "vue";
import { feriadoAcademicoService } from "@/modules/feriados-academicos/services/feriadoAcademicoService";
import { useToast } from "primevue/usetoast";
import type { FeriadoAcademico } from "@/modules/feriados-academicos/types";

export function useFeriadosAcademicos() {
  const toast = useToast();
  const items = ref<FeriadoAcademico[]>([]);
  const loading = ref(false);

  const lazyParams = reactive({
    sortField: "mes" as string | undefined,
    sortOrder: 1 as number | undefined,
    filters: {
      global: { value: null as string | null, matchMode: "contains" },
      estado: undefined as any,
    },
  });

  const fetchItems = async () => {
    loading.value = true;
    try {
      const response = await feriadoAcademicoService.getAll(
        lazyParams.filters.global.value ?? undefined,
        lazyParams.sortField,
        lazyParams.sortOrder,
        lazyParams.filters.estado,
      );
      const apiData = response.data;
      if (apiData && apiData.success && apiData.data && Array.isArray(apiData.data.feriados)) {
        items.value = apiData.data.feriados;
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
          "Error al cargar feriados académicos",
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

  watch(() => lazyParams.filters, () => onFilter(), { deep: true });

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