import { watch, ref, reactive } from "vue";
import type { Rol } from "@/modules/roles/types";
import { rolService } from "@/modules/roles/services/rolService";
import { useToast } from "primevue/usetoast";

export function useRoles() {
  const toast = useToast();
  const roles = ref<Rol[]>([]);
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

  const fetchRoles = async () => {
    loading.value = true;
    try {
      const params = {
        search: lazyParams.filters.global.value || undefined,
        sortField: lazyParams.sortField,
        sortOrder: lazyParams.sortOrder,
        estado: lazyParams.filters.estado,
      };
      const response = await rolService.list(params);
      const apiData = response.data as any;
      if (
        apiData &&
        apiData.success &&
        apiData.data &&
        Array.isArray(apiData.data.roles)
      ) {
        roles.value = apiData.data.roles as Rol[];
      } else if (apiData && Array.isArray(apiData.data)) {
        roles.value = apiData.data as Rol[];
      } else {
        roles.value = [];
      }
    } catch (error: any) {
      roles.value = [];
      toast.add({
        severity: "error",
        summary: "Error",
        detail: error.response?.data?.message || "Error al cargar roles",
        life: 3000,
      });
    } finally {
      loading.value = false;
    }
  };

  fetchRoles();

  interface SortEvent {
    sortField: string | undefined;
    sortOrder: number | undefined;
  }

  const onFilter = () => {
    fetchRoles();
  };

  const onSort = (event: SortEvent) => {
    if (
      lazyParams.sortField === event.sortField &&
      lazyParams.sortOrder === event.sortOrder
    )
      return;
    lazyParams.sortField = event.sortField;
    lazyParams.sortOrder = event.sortOrder;
    fetchRoles();
  };

  watch(
    () => lazyParams.filters,
    () => onFilter(),
    { deep: true },
  );

  return {
    roles,
    loading,
    lazyParams,
    isTableView,
    fetchRoles,
    onFilter,
    onSort,
  };
}
