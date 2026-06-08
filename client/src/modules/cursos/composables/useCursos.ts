import { watch, ref, reactive } from "vue";
import { cursoService } from "@/modules/cursos/services/cursoService";
import { useToast } from "primevue/usetoast";
import type { Curso } from "@/modules/cursos/types";

interface FilterOption {
  id: string;
  nombre: string;
  codigo?: string;
  label?: string;
}

export function useCursos() {
  const toast = useToast();
  const cursos = ref<Curso[]>([]);
  const loading = ref(false);
  const isTableView = ref(true);

  const periodos = ref<FilterOption[]>([]);
  const programas = ref<FilterOption[]>([]);
  const aulas = ref<FilterOption[]>([]);
  const docentes = ref<FilterOption[]>([]);
  const loadingFilters = ref(false);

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
    aulaId: undefined as string | undefined,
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
        lazyParams.aulaId,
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

  const loadFilterOptions = async () => {
    loadingFilters.value = true;
    try {
      const [perRes, progRes, aulRes, docRes] = await Promise.all([
        cursoService.getPeriodos(),
        cursoService.getProgramas(),
        cursoService.getAulas(),
        cursoService.getDocentes(""),
      ]);

      periodos.value = (Array.isArray(perRes.data) ? perRes.data : []).map(
        (p: FilterOption) => ({ id: p.id, nombre: p.nombre }),
      );
      programas.value = (Array.isArray(progRes.data) ? progRes.data : []).map(
        (p: FilterOption) => ({ id: p.id, nombre: p.nombre }),
      );
      aulas.value = (Array.isArray(aulRes.data) ? aulRes.data : []).map(
        (a: FilterOption) => ({
          id: a.id,
          nombre: a.nombre,
          codigo: a.codigo,
        }),
      );
      const rawDocentes = Array.isArray(docRes.data) ? docRes.data : [];
      docentes.value = rawDocentes.map((d: any) => ({
        id: d.id,
        nombre: `${d.nombre} ${d.apellido}`,
      }));
    } catch {
      toast.add({
        severity: "error",
        summary: "Error",
        detail: "Error al cargar opciones de filtro",
        life: 3000,
      });
    } finally {
      loadingFilters.value = false;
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
  loadFilterOptions();

  return {
    cursos,
    loading,
    isTableView,
    lazyParams,
    periodos,
    programas,
    aulas,
    docentes,
    loadingFilters,
    fetchCursos,
    onFilter,
    onSort,
    onFilterChange,
  };
}
