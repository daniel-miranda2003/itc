import { ref, reactive } from "vue";
import { feriadoAcademicoService } from "@/modules/feriados-academicos/services/feriadoAcademicoService";
import { useToast } from "primevue/usetoast";
import type { FeriadoAcademico } from "@/modules/feriados-academicos/types";

export function useFeriadosAcademicos() {
  const toast = useToast();
  const items = ref<FeriadoAcademico[]>([]);
  const totalRecords = ref(0);
  const loading = ref(false);

  const lazyParams = reactive({
    first: 0,
    rows: 10,
    page: 1,
    sortField: "mes" as string | undefined,
    sortOrder: 1 as number | undefined,
    filters: {
      global: { value: null as string | null, matchMode: "contains" },
    },
  });

  const fetchItems = async () => {
    loading.value = true;
    try {
      const params = {
        page: lazyParams.page,
        limit: lazyParams.rows,
        search: lazyParams.filters.global.value,
        sortField: lazyParams.sortField,
        sortOrder: lazyParams.sortOrder,
      };
      const response = await feriadoAcademicoService.list(params);
      items.value = response.data.feriados;
      totalRecords.value = response.data.total;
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
    fetchItems();
  };

  const onFilter = () => {
    lazyParams.page = 1;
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

  return {
    items,
    totalRecords,
    loading,
    lazyParams,
    fetchItems,
    onPage,
    onFilter,
    onSort,
  };
}
