import { ref, reactive } from "vue";
import { userService } from "@/modules/usuarios/services/userService";
import { useToast } from "primevue/usetoast";
import type { Rol, Usuario } from "@/modules/usuarios/types";

export function useUsers() {
  const toast = useToast();
  const users = ref<Usuario[]>([]);
  const totalRecords = ref(0);
  const loading = ref(false);
  const roles = ref<Rol[]>([]);
  const isTableView = ref(true);

  const lazyParams = reactive({
    first: 0,
    rows: 10,
    page: 1,
    sortField: undefined as string | undefined,
    sortOrder: undefined as number | undefined,
    filters: {
      global: { value: null as string | null, matchMode: "contains" },
    },
  });

  const fetchUsers = async () => {
    loading.value = true;
    try {
      const params = {
        page: lazyParams.page,
        limit: lazyParams.rows,
        search: lazyParams.filters.global.value,
        sortField: lazyParams.sortField,
        sortOrder: lazyParams.sortOrder,
      };
      const response = await userService.list(params);
      users.value = response.data.usuarios;
      totalRecords.value = response.data.total;
    } catch (error) {
      toast.add({
        severity: "error",
        summary: "Error",
        detail: "Error al cargar usuarios",
        life: 3000,
      });
    } finally {
      loading.value = false;
    }
  };

  const fetchRoles = async () => {
    try {
      const response = await userService.getRoles();
      roles.value = response.data;
    } catch {
      toast.add({
        severity: "error",
        summary: "Error",
        detail: "Error al cargar roles",
        life: 3000,
      });
    }
  };

  interface PageEvent {
    page: number;
    rows: number;
  }

  interface SortEvent {
    sortField: string | undefined;
    sortOrder: number | undefined;
  }

  const onPage = (event: PageEvent) => {
    const newPage = event.page + 1;
    if (lazyParams.page === newPage && lazyParams.rows === event.rows) return;
    lazyParams.page = newPage;
    lazyParams.rows = event.rows;
    fetchUsers();
  };

  const onFilter = () => {
    lazyParams.page = 1;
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

  return {
    users,
    totalRecords,
    loading,
    roles,
    lazyParams,
    isTableView,
    fetchUsers,
    fetchRoles,
    onPage,
    onFilter,
    onSort,
  };
}
