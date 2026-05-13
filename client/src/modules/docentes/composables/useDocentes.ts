import { ref, reactive } from "vue";
import { docenteService } from "@/modules/docentes/services/docenteService";
import { useToast } from "primevue/usetoast";
import type { Docente } from "@/modules/docentes/types";

export function useDocentes() {
  const toast = useToast();
  const docentes = ref<Docente[]>([]);
  const totalRecords = ref(0);
  const loading = ref(false);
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

  const fetchDocentes = async () => {
    loading.value = true;
    try {
      const params = {
        page: lazyParams.page,
        limit: lazyParams.rows,
        search: lazyParams.filters.global.value,
        sortField: lazyParams.sortField,
        sortOrder: lazyParams.sortOrder,
      };
      const response = await docenteService.list(params);
      docentes.value = response.data.docentes;
      totalRecords.value = response.data.total;
    } catch (error) {
      toast.add({
        severity: "error",
        summary: "Error",
        detail: "Error al cargar docentes",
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
    fetchDocentes();
  };

  const onFilter = () => {
    lazyParams.page = 1;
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

  return {
    docentes,
    totalRecords,
    loading,
    lazyParams,
    isTableView,
    fetchDocentes,
    onPage,
    onFilter,
    onSort,
  };
}
