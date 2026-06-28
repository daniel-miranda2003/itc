import { watch, ref, reactive } from "vue";
import type { Permiso } from "@/modules/permisos/types";
import { permisoService } from "@/modules/permisos/services/permisoService";
import { useToast } from "primevue/usetoast";

export function usePermisos() {
  const toast = useToast();
  const permisos = ref<Permiso[]>([]);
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

  const fetchPermisos = async () => {
    loading.value = true;
    try {
      const params = {
        search: lazyParams.filters.global.value || undefined,
        sortField: lazyParams.sortField,
        sortOrder: lazyParams.sortOrder,
        estado: lazyParams.filters.estado,
      };
      const response = await permisoService.getAll(params);
      const apiData = response.data as any;
      if (
        apiData &&
        apiData.success &&
        apiData.data &&
        Array.isArray(apiData.data.permisos)
      ) {
        permisos.value = apiData.data.permisos as Permiso[];
      } else if (apiData && Array.isArray(apiData.data)) {
        permisos.value = apiData.data as Permiso[];
      } else if (Array.isArray(apiData)) {
        permisos.value = apiData as Permiso[];
      } else {
        permisos.value = [];
      }
    } catch (error: any) {
      permisos.value = [];
      toast.add({
        severity: "error",
        summary: "Error",
        detail: error.response?.data?.message || "Error al cargar permisos",
        life: 3000,
      });
    } finally {
      loading.value = false;
    }
  };

  fetchPermisos();

  interface SortEvent {
    sortField: string | undefined;
    sortOrder: number | undefined;
  }

  const onFilter = () => {
    fetchPermisos();
  };

  const onSort = (event: SortEvent) => {
    if (
      lazyParams.sortField === event.sortField &&
      lazyParams.sortOrder === event.sortOrder
    )
      return;
    lazyParams.sortField = event.sortField;
    lazyParams.sortOrder = event.sortOrder;
    fetchPermisos();
  };

  watch(
    () => lazyParams.filters,
    () => onFilter(),
    { deep: true },
  );

  return {
    permisos,
    loading,
    lazyParams,
    isTableView,
    fetchPermisos,
    onFilter,
    onSort,
  };
}
