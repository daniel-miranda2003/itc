import { watch, ref, reactive } from "vue";
import { modalidadService } from "@/modules/modalidades/services/modalidadService";
import { useToast } from "primevue/usetoast";
import type { Modalidad } from "@/modules/modalidades/types";

export function useModalidades() {
  const toast = useToast();
  const items = ref<Modalidad[]>([]);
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
      const response = await modalidadService.getAll(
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
        Array.isArray(apiData.data.modalidades)
      ) {
        items.value = apiData.data.modalidades;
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
        detail: error.response?.data?.message || "Error al cargar modalidades",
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
