import { watch, ref, reactive } from "vue";
import { cursoService } from "@/modules/cursos/services/cursoService";
import { useToast } from "primevue/usetoast";
import type { Curso } from "@/modules/cursos/types";

export function useCursos() {
  const toast = useToast();
  const cursos = ref<Curso[]>([]);
  const loading = ref(false);
  const isTableView = ref(true);

  const lazyParams = reactive({
    sortField: "" as string | undefined,
    sortOrder: 0 as number | undefined,
    filters: {
      global: { value: null as string | null, matchMode: "contains" as string },
      estado: undefined as string | undefined,
      modalidadId: undefined as string | undefined,
    },
    docenteId: undefined as string | undefined,
    periodoId: undefined as string | undefined,
    programaId: undefined as string | undefined,
    estado: undefined as string | undefined,
  });

  const fetchCursos = async () => {
    loading.value = true;
    try {
      const response = await cursoService.getAll(
        lazyParams.filters.global.value ?? undefined,
        lazyParams.sortField,
        lazyParams.sortOrder,
        lazyParams.filters.estado,
        lazyParams.docenteId,
        lazyParams.periodoId,
        lazyParams.programaId,
        lazyParams.filters.modalidadId,
      );
      
      if (response?.success && Array.isArray(response.data)) {
        cursos.value = response.data;
      } else {
        cursos.value = [];
      }
    } catch (error: unknown) {
      const err = error as {
        response?: { data?: { message?: string } };
        message?: string;
      };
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

  const onFilter = () => {
    fetchCursos();
  };

  const onSort = (event: {
    sortField: string | undefined;
    sortOrder: number | undefined;
  }) => {
    lazyParams.sortField = event.sortField;
    lazyParams.sortOrder = event.sortOrder;
    fetchCursos();
  };

  const onFilterChange = () => {
    fetchCursos();
  };

  watch(
    () => lazyParams.filters,
    () => onFilter(),
    { deep: true },
  );

  fetchCursos();

  return {
    cursos,
    loading,
    isTableView,
    lazyParams,
    fetchCursos,
    onFilter,
    onSort,
    onFilterChange,
  };
}
