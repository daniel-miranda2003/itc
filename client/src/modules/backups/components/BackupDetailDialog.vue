<script setup lang="ts">
import { ref, computed } from "vue";
import Dialog from "primevue/dialog";
import Button from "primevue/button";
import Tag from "primevue/tag";
import type { Backup } from "@/modules/backups/types/index";
import {
  X,
  HardDrive,
  Database,
  Calendar,
  Clock,
  User,
  FileText,
  AlertTriangle,
  RefreshCw,
  FolderOpen,
  Info,
} from "lucide-vue-next";

const emit = defineEmits<{
  retry: [id: string];
}>();

const visible = ref(false);
const backup = ref<Backup | null>(null);

const open = (b: Backup) => {
  backup.value = b;
  visible.value = true;
};

defineExpose({ open });

const statusSeverity = (estado: string) => {
  switch (estado) {
    case "COMPLETED":
      return "success";
    case "FAILED":
      return "danger";
    case "IN_PROGRESS":
      return "warn";
    default:
      return "info";
  }
};

const statusLabel = (estado: string) => {
  switch (estado) {
    case "COMPLETED":
      return "Completado";
    case "FAILED":
      return "Fallido";
    case "IN_PROGRESS":
      return "En Progreso";
    default:
      return estado;
  }
};

const tablasLabel = computed(() => {
  if (!backup.value) return "—";
  return backup.value.tipo === "FULL"
    ? `${backup.value.tablas} tablas (completo)`
    : `${backup.value.tablas} tablas`;
});

const handleRetry = () => {
  if (!backup.value) return;
  emit("retry", backup.value.id);
  visible.value = false;
};
</script>

<template>
  <Dialog
    v-model:visible="visible"
    modal
    :draggable="false"
    :closable="false"
    class="!w-[95vw] !max-w-[680px] custom-dialog"
    :pt="{ header: { class: '!p-0 !border-0' }, content: { class: '!p-0' } }"
  >
    <template #header>
      <div
        class="flex items-center justify-between w-full px-6 pt-6 pb-4 border-b border-gray-100 dark:border-white/5"
      >
        <div class="flex items-center gap-4 min-w-0">
          <div
            class="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 dark:from-indigo-500/20 dark:to-purple-500/20 border border-indigo-200/50 dark:border-indigo-700/30 flex items-center justify-center shrink-0"
          >
            <HardDrive class="w-6 h-6 text-primary-600 dark:text-primary-400" />
          </div>
          <div class="min-w-0">
            <h2
              class="text-lg font-black text-gray-900 dark:text-white leading-none mb-1.5 truncate"
            >
              {{ backup?.nombre }}
            </h2>
            <div class="flex items-center gap-2 flex-wrap">
              <Tag
                :value="backup?.tipo === 'FULL' ? 'COMPLETO' : 'INCREMENTAL'"
                :severity="backup?.tipo === 'FULL' ? 'info' : 'warn'"
                class="!text-[9px] !font-black"
              />
              <Tag
                :value="statusLabel(backup?.estado ?? '')"
                :severity="statusSeverity(backup?.estado ?? '')"
                class="!text-[9px] !font-black"
              />
              <span class="text-xs text-gray-400 font-medium">{{
                backup?.tamanoFormateado
              }}</span>
            </div>
          </div>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <Button
            @click="visible = false"
            variant="text"
            rounded
            class="!text-gray-400 hover:!text-gray-700 dark:hover:!text-gray-200 !p-2"
          >
            <X class="w-5 h-5" />
          </Button>
        </div>
      </div>
    </template>

    <div v-if="backup" class="overflow-auto max-h-[75vh]">
      <!-- Stats bar -->
      <div
        class="grid grid-cols-2 sm:grid-cols-4 gap-0 border-b border-gray-100 dark:border-white/5"
      >
        <div
          class="flex flex-col items-center justify-center py-5 px-4 border-r border-gray-100 dark:border-white/5"
        >
          <div
            class="flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400 mb-1"
          >
            <HardDrive class="w-4 h-4" />
            <span class="text-xl font-black">{{
              backup.tamanoFormateado
            }}</span>
          </div>
          <span
            class="text-[10px] font-black uppercase tracking-widest text-gray-400"
          >
            Tamaño
          </span>
        </div>
        <div
          class="flex flex-col items-center justify-center py-5 px-4 border-r border-gray-100 dark:border-white/5"
        >
          <div
            class="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 mb-1"
          >
            <Database class="w-4 h-4" />
            <span class="text-xl font-black">{{ backup.tablas }}</span>
          </div>
          <span
            class="text-[10px] font-black uppercase tracking-widest text-gray-400"
          >
            Tablas
          </span>
        </div>
        <div
          class="flex flex-col items-center justify-center py-5 px-4 border-r border-gray-100 dark:border-white/5"
        >
          <div
            class="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 mb-1"
          >
            <Info class="w-4 h-4" />
            <span class="text-xl font-black text-xs">{{
              backup.comprimido ? "Sí" : "No"
            }}</span>
          </div>
          <span
            class="text-[10px] font-black uppercase tracking-widest text-gray-400"
          >
            Comprimido
          </span>
        </div>
        <div class="flex flex-col items-center justify-center py-5 px-4">
          <div
            class="flex items-center gap-1.5 text-green-600 dark:text-green-400 mb-1"
          >
            <Calendar class="w-4 h-4" />
            <span
              class="text-xl font-black text-xs leading-tight text-center"
              >{{ backup.tipo === "FULL" ? "Completo" : "Incremental" }}</span
            >
          </div>
          <span
            class="text-[10px] font-black uppercase tracking-widest text-gray-400"
          >
            Tipo
          </span>
        </div>
      </div>

      <!-- Meta info grid -->
      <div
        class="grid grid-cols-1 sm:grid-cols-2 gap-4 px-6 py-4 border-b border-gray-100 dark:border-white/5 bg-gray-50/50 dark:bg-white/[0.02]"
      >
        <div class="flex items-center gap-3">
          <div
            class="w-8 h-8 rounded-xl bg-gray-100 dark:bg-[#222] flex items-center justify-center shrink-0"
          >
            <FileText class="w-4 h-4 text-gray-400" />
          </div>
          <div class="min-w-0">
            <p
              class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-0.5"
            >
              Archivo
            </p>
            <p
              class="text-xs font-bold text-gray-900 dark:text-white break-all"
            >
              {{ backup.nombre }}
            </p>
          </div>
        </div>
        <div class="flex items-center gap-3">
          <div
            class="w-8 h-8 rounded-xl bg-gray-100 dark:bg-[#222] flex items-center justify-center shrink-0"
          >
            <User class="w-4 h-4 text-gray-400" />
          </div>
          <div>
            <p
              class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-0.5"
            >
              Creado por
            </p>
            <p class="text-xs font-bold text-gray-900 dark:text-white">
              {{ backup.creadoPorUser?.nombreUsuario || "Sistema" }}
            </p>
          </div>
        </div>
        <div class="flex items-center gap-3">
          <div
            class="w-8 h-8 rounded-xl bg-gray-100 dark:bg-[#222] flex items-center justify-center shrink-0"
          >
            <Calendar class="w-4 h-4 text-gray-400" />
          </div>
          <div>
            <p
              class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-0.5"
            >
              Creado
            </p>
            <p class="text-xs font-bold text-gray-900 dark:text-white">
              {{ backup.creadoEn }}
            </p>
          </div>
        </div>
        <div class="flex items-center gap-3">
          <div
            class="w-8 h-8 rounded-xl bg-gray-100 dark:bg-[#222] flex items-center justify-center shrink-0"
          >
            <Clock class="w-4 h-4 text-gray-400" />
          </div>
          <div>
            <p
              class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-0.5"
            >
              Actualizado
            </p>
            <p class="text-xs font-bold text-gray-900 dark:text-white">
              {{ backup.actualizadoEn }}
            </p>
          </div>
        </div>
        <div class="flex items-center gap-3 sm:col-span-2">
          <div
            class="w-8 h-8 rounded-xl bg-gray-100 dark:bg-[#222] flex items-center justify-center shrink-0"
          >
            <FolderOpen class="w-4 h-4 text-gray-400" />
          </div>
          <div class="min-w-0">
            <p
              class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-0.5"
            >
              Ruta
            </p>
            <p
              class="text-xs font-medium text-gray-500 dark:text-gray-400 break-all font-mono"
            >
              {{ backup.ruta }}
            </p>
          </div>
        </div>
        <div class="flex items-center gap-3 sm:col-span-2">
          <div
            class="w-8 h-8 rounded-xl bg-gray-100 dark:bg-[#222] flex items-center justify-center shrink-0"
          >
            <svg
              class="w-4 h-4 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path
                d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"
              />
            </svg>
          </div>
          <div class="min-w-0">
            <p
              class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-0.5"
            >
              SHA-256
            </p>
            <p
              v-if="backup.sha256"
              class="text-xs font-mono font-medium text-gray-500 dark:text-gray-400 break-all select-all"
              :title="backup.sha256"
            >
              {{ backup.sha256 }}
            </p>
            <p
              v-else
              class="text-xs font-medium text-gray-400 dark:text-gray-500 italic"
            >
              {{
                backup.estado === "IN_PROGRESS"
                  ? "Por calcular..."
                  : "No disponible"
              }}
            </p>
          </div>
        </div>
      </div>

      <!-- Error message for FAILED backups -->
      <div
        v-if="backup.estado === 'FAILED' && backup.errorMensaje"
        class="px-6 py-5"
      >
        <div
          class="flex items-start gap-4 p-4 bg-red-50 dark:bg-red-950/20 rounded-xl border border-red-200 dark:border-red-800/30"
        >
          <AlertTriangle class="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
          <div class="min-w-0">
            <p
              class="text-xs font-black text-red-700 dark:text-red-400 uppercase tracking-widest mb-1"
            >
              Error
            </p>
            <p
              class="text-xs font-medium text-red-600 dark:text-red-300 whitespace-pre-wrap font-mono"
            >
              {{ backup.errorMensaje }}
            </p>
          </div>
        </div>
      </div>

      <!-- Empty state for IN_PROGRESS -->
      <div v-else-if="backup.estado === 'IN_PROGRESS'" class="px-6 py-5">
        <div
          class="flex items-center gap-3 p-4 bg-amber-50 dark:bg-amber-900/10 rounded-xl border border-amber-200 dark:border-amber-800/30"
        >
          <div
            class="w-4 h-4 border-2 border-amber-500 border-t-transparent rounded-full animate-spin shrink-0"
          />
          <span class="text-xs font-bold text-amber-700 dark:text-amber-400"
            >Este respaldo se está generando en segundo plano...</span
          >
        </div>
      </div>

      <!-- Details section -->
      <div class="px-6 py-5">
        <p
          class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3"
        >
          Información del respaldo
        </p>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div
            class="flex items-center gap-3 p-3 bg-gray-50 dark:bg-[#1a1a1a] rounded-xl border border-gray-100 dark:border-[#222]"
          >
            <HardDrive class="w-4 h-4 text-gray-400 shrink-0" />
            <div>
              <p class="text-[9px] font-black uppercase text-gray-400 mb-0.5">
                Tamaño en disco
              </p>
              <p class="text-xs font-bold text-gray-900 dark:text-white">
                {{ backup.tamanoFormateado }} ({{
                  (backup.tamano / 1024).toFixed(0)
                }}
                KB)
              </p>
            </div>
          </div>
          <div
            class="flex items-center gap-3 p-3 bg-gray-50 dark:bg-[#1a1a1a] rounded-xl border border-gray-100 dark:border-[#222]"
          >
            <Database class="w-4 h-4 text-gray-400 shrink-0" />
            <div>
              <p class="text-[9px] font-black uppercase text-gray-400 mb-0.5">
                {{ backup.tipo === "FULL" ? "Cobertura" : "Tablas incluidas" }}
              </p>
              <p class="text-xs font-bold text-gray-900 dark:text-white">
                {{ tablasLabel }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Actions -->
      <div
        class="flex items-center justify-end gap-2 px-6 py-4 border-t border-gray-100 dark:border-white/5 bg-gray-50/50 dark:bg-white/[0.02]"
      >
        <Button
          v-if="backup.estado === 'FAILED'"
          @click="handleRetry"
          class="!bg-amber-500 !text-white !border-none !font-black !text-xs !px-5 !py-2.5 !rounded-xl transition-colors hover:!bg-amber-600"
        >
          <template #icon><RefreshCw class="w-4 h-4 mr-1.5" /></template>
          Reintentar
        </Button>
        <Button
          v-if="backup.estado === 'IN_PROGRESS'"
          disabled
          class="!bg-gray-300 dark:!bg-[#333] !text-gray-500 dark:!text-gray-400 !border-none !font-black !text-xs !px-5 !py-2.5 !rounded-xl"
        >
          Generando...
        </Button>
      </div>
    </div>
  </Dialog>
</template>
