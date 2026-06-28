import { watch, ref, reactive } from "vue";
import { programaService } from "@/modules/programas/services/programaService";
import { useToast } from "primevue/usetoast";
import type { Programa } from "@/modules/programas/types";

export function useProgramas() {
  const toast = useToast();
  const items = ref<Programa[]>([]);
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
      const params = {
        search: lazyParams.filters.global.value || undefined,
        sortField: lazyParams.sortField,
        sortOrder: lazyParams.sortOrder,
        estado: lazyParams.filters.estado,
      };
      const response = await programaService.getAll(params);
      const apiData = response.data as any;
      if (
        apiData &&
        apiData.success &&
        apiData.data &&
        Array.isArray(apiData.data.programas)
      ) {
        items.value = apiData.data.programas as Programa[];
      } else if (apiData && Array.isArray(apiData.data)) {
        items.value = apiData.data as Programa[];
      } else if (Array.isArray(apiData)) {
        items.value = apiData as Programa[];
      } else {
        items.value = [];
      }
    } catch (error: any) {
      items.value = [];
      toast.add({
        severity: "error",
        summary: "Error",
        detail: error.response?.data?.message || "Error al cargar programas",
        life: 3000,
      });
    } finally {
      loading.value = false;
    }
  };

  fetchItems();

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

  return {
    items,
    loading,
    lazyParams,
    fetchItems,
    onFilter,
    onSort,
  };
}
