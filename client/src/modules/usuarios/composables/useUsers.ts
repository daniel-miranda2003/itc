import { watch, ref, reactive } from "vue";
import { userService } from "@/modules/usuarios/services/userService";
import { useToast } from "primevue/usetoast";
import type { Rol, Usuario } from "@/modules/usuarios/types";

export function useUsers() {
  const toast = useToast();
  const users = ref<Usuario[]>([]);
  const loading = ref(false);
  const roles = ref<Rol[]>([]);
  const isTableView = ref(true);

  const lazyParams = reactive({
    sortField: undefined as string | undefined,
    sortOrder: undefined as number | undefined,
    filters: {
      global: { value: null as string | null, matchMode: "contains" },
      estado: undefined as any,
      rolId: undefined as string | undefined,
    },
  });

  const fetchUsers = async () => {
    loading.value = true;
    try {
      const response = await userService.getAll(
        lazyParams.filters.global.value ?? undefined,
        lazyParams.sortField,
        lazyParams.sortOrder,
        lazyParams.filters.estado,
        lazyParams.filters.rolId,
      );
      if (response && response.success) {
        // Handle both direct array and nested usuarios array
        const data = response.data as any;
        if (data && Array.isArray(data.usuarios)) {
          users.value = data.usuarios;
        } else if (Array.isArray(data)) {
          users.value = data;
        } else {
          users.value = [];
        }
      }
    } catch (error: any) {
      toast.add({
        severity: "error",
        summary: "Error",
        detail: error.response?.data?.message || "Error al cargar usuarios",
        life: 3000,
      });
    } finally {
      loading.value = false;
    }
  };

  const fetchRoles = async () => {
    try {
      const response = await userService.getRoles();
      const apiData = response as any;
      if (
        apiData &&
        apiData.success &&
        apiData.data &&
        Array.isArray(apiData.data.roles)
      ) {
        roles.value = apiData.data.roles;
      } else if (apiData && Array.isArray(apiData.data)) {
        roles.value = apiData.data;
      } else if (Array.isArray(apiData)) {
        roles.value = apiData;
      } else {
        roles.value = [];
      }
    } catch (error: any) {
      toast.add({
        severity: "error",
        summary: "Error",
        detail: error.response?.data?.message || "Error al cargar roles",
        life: 3000,
      });
    }
  };

  interface SortEvent {
    sortField: string | undefined;
    sortOrder: number | undefined;
  }

  const onFilter = () => {
    fetchUsers();
  };

  const onSort = (event: SortEvent) => {
    if (
      lazyParams.sortField === event.sortField &&
      lazyParams.sortOrder === event.sortOrder
    )
      return;
    lazyParams.sortField = event.sortField;
    lazyParams.sortOrder = event.sortOrder;
    fetchUsers();
  };

  watch(
    () => lazyParams.filters,
    () => onFilter(),
    { deep: true },
  );

  fetchUsers();
  fetchRoles();

  return {
    users,
    loading,
    roles,
    lazyParams,
    isTableView,
    fetchUsers,
    fetchRoles,
    onFilter,
    onSort,
  };
}
