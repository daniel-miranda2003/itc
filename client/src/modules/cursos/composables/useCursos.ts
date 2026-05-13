import { ref, reactive } from "vue";
import { cursoService } from "@/modules/cursos/services/cursoService";
import { useToast } from "primevue/usetoast";
import type { Curso, ListParams } from "@/modules/cursos/types";

export function useCursos() {
  const toast = useToast();
  const cursos = ref<Curso[]>([]);
  const totalRecords = ref(0);
  const loading = ref(false);
  const isTableView = ref(true);

  const lazyParams = reactive<{
    first: number;
    rows: number;
    page: number;
    sortField: string | undefined;
    sortOrder: number | undefined;
    filters: { global: { value: string | null; matchMode: string } };
    docenteId: string | undefined;
    periodoId: string | undefined;
    programaId: string | undefined;
    estado: string | undefined;
  }>({
    first: 0,
    rows: 10,
    page: 1,
    sortField: undefined,
    sortOrder: undefined,
    filters: { global: { value: null as string | null, matchMode: "contains" } },
    docenteId: undefined,
    periodoId: undefined,
    programaId: undefined,
    estado: undefined,
  });

  const fetchCursos = async () => {
    loading.value = true;
    try {
      const params: ListParams = {
        page: lazyParams.page,
        limit: lazyParams.rows,
        search: lazyParams.filters.global.value,
        sortField: lazyParams.sortField,
        sortOrder: lazyParams.sortOrder,
        docenteId: lazyParams.docenteId,
        periodoId: lazyParams.periodoId,
        programaId: lazyParams.programaId,
        estado: lazyParams.estado,
      };
      const response = await cursoService.list(params);
      if (response.data?.data) {
        cursos.value = response.data.data.cursos || [];
        totalRecords.value = response.data.data.total || 0;
      }
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      console.error("Error al cargar cursos:", err.response?.data || err.message);
      toast.add({
        severity: "error",
        summary: "Error",
        detail: err.response?.data?.message || "Error al cargar cursos",
        life: 3000,
      });
    } finally {
      loading.value = false;
    }
  };

  const onPage = (event: { page: number; rows: number }) => {
    lazyParams.page = event.page + 1;
    lazyParams.rows = event.rows;
    fetchCursos();
  };

  const onFilter = () => {
    lazyParams.page = 1;
    fetchCursos();
  };

  const onSort = (event: { sortField: string | undefined; sortOrder: number | undefined }) => {
    lazyParams.sortField = event.sortField;
    lazyParams.sortOrder = event.sortOrder;
    fetchCursos();
  };

  const onFilterChange = () => {
    lazyParams.page = 1;
    fetchCursos();
  };

  return {
    cursos,
    totalRecords,
    loading,
    isTableView,
    lazyParams,
    fetchCursos,
    onPage,
    onFilter,
    onSort,
    onFilterChange,
  };
}
