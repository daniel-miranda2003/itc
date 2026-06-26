import { ref, computed, onUnmounted } from "vue";
import type { Backup } from "@/modules/backups/types";
import { backupService } from "@/modules/backups/services/backupService";
import { useToast } from "primevue/usetoast";

export function useBackups() {
  const toast = useToast();
  const backups = ref<Backup[]>([]);
  const loading = ref(false);
  const searchQuery = ref("");
  const tipoFilter = ref<string | undefined>(undefined);

  const sortField = ref<string>("creadoEn");
  const sortOrder = ref<number>(-1);

  let pollTimer: ReturnType<typeof setInterval> | null = null;

  const filteredBackups = computed(() => {
    let result = backups.value;
    if (searchQuery.value) {
      const q = searchQuery.value.toLowerCase();
      result = result.filter((b) => b.nombre.toLowerCase().includes(q));
    }
    if (tipoFilter.value) {
      result = result.filter((b) => b.tipo === tipoFilter.value);
    }
    return result;
  });

  const sortedBackups = computed(() => {
    const arr = [...filteredBackups.value];
    const field = sortField.value;
    const order = sortOrder.value;
    arr.sort((a: any, b: any) => {
      let va = a[field];
      let vb = b[field];
      if (va == null) va = "";
      if (vb == null) vb = "";
      if (va < vb) return -1 * order;
      if (va > vb) return 1 * order;
      return 0;
    });
    return arr;
  });

  const totalRecords = computed(() => sortedBackups.value.length);
  const totalFull = computed(
    () => filteredBackups.value.filter((b) => b.tipo === "FULL").length,
  );
  const totalIncremental = computed(
    () => filteredBackups.value.filter((b) => b.tipo === "INCREMENTAL").length,
  );
  const totalSize = computed(() => {
    const bytes = filteredBackups.value.reduce(
      (acc, b) => acc + (b.tamano || 0),
      0,
    );
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  });

  const hasInProgress = computed(() =>
    backups.value.some((b) => b.estado === "IN_PROGRESS"),
  );

  const isCreateDisabled = computed(() => hasInProgress.value);

  const startPolling = () => {
    if (pollTimer !== null) return;
    pollTimer = setInterval(() => {
      _fetch();
    }, 5000);
  };

  const stopPolling = () => {
    if (pollTimer !== null) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
  };

  const _fetch = async () => {
    loading.value = true;
    try {
      const response = await backupService.list({});
      const apiData = response.data as any;
      if (apiData?.success && apiData?.data) {
        const d = apiData.data;
        backups.value = d.backups || [];
      } else {
        backups.value = [];
      }
    } catch {
      backups.value = [];
      toast.add({
        severity: "error",
        summary: "Error",
        detail: "Error al cargar respaldos",
        life: 3000,
      });
    } finally {
      loading.value = false;
    }
    if (hasInProgress.value) {
      startPolling();
    } else {
      stopPolling();
    }
  };

  const fetchBackups = _fetch;

  const createBackup = async (tipo: "FULL" | "INCREMENTAL") => {
    const response = await backupService.create(tipo);
    const apiData = response.data as any;
    if (apiData?.success) {
      toast.add({
        severity: "success",
        summary: "Éxito",
        detail: apiData.message || "Respaldo iniciado exitosamente",
        life: 3000,
      });
      await fetchBackups();
    }
    return apiData;
  };

  const deleteBackup = async (id: string) => {
    await backupService.delete(id);
    toast.add({
      severity: "success",
      summary: "Éxito",
      detail: "Respaldo eliminado exitosamente",
      life: 3000,
    });
    await fetchBackups();
  };

  const deleteSelected = async (ids: string[]) => {
    await backupService.bulkDelete(ids);
    toast.add({
      severity: "success",
      summary: "Éxito",
      detail: "Respaldos eliminados exitosamente",
      life: 3000,
    });
    await fetchBackups();
  };

  const retryBackup = async (id: string) => {
    const response = await backupService.retry(id);
    const apiData = response.data as any;
    if (apiData?.success) {
      toast.add({
        severity: "success",
        summary: "Éxito",
        detail: apiData.message || "Reintentando respaldo...",
        life: 3000,
      });
      await fetchBackups();
    }
    return apiData;
  };

  const cleanupOld = async () => {
    const response = await backupService.cleanup();
    const apiData = response.data as any;
    if (apiData?.success) {
      toast.add({
        severity: "success",
        summary: "Limpieza",
        detail: apiData.message || "Limpieza completada",
        life: 3000,
      });
      await fetchBackups();
    }
    return apiData;
  };

  onUnmounted(() => {
    stopPolling();
  });

  return {
    backups,
    sortedBackups,
    loading,
    totalRecords,
    totalFull,
    totalIncremental,
    totalSize,
    searchQuery,
    tipoFilter,
    sortField,
    sortOrder,
    isCreateDisabled,
    hasInProgress,
    fetchBackups,
    createBackup,
    deleteBackup,
    deleteSelected,
    retryBackup,
    cleanupOld,
  };
}
