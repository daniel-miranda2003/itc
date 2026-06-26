<script setup lang="ts">
import { ref } from "vue";
import Dialog from "primevue/dialog";
import Button from "primevue/button";
import { HardDrive, Database } from "lucide-vue-next";

const emit = defineEmits<{
  create: [tipo: "FULL" | "INCREMENTAL"];
}>();

const visible = ref(false);
const loading = ref(false);
const selectedTipo = ref<"FULL" | "INCREMENTAL" | null>(null);

const open = () => {
  selectedTipo.value = null;
  visible.value = true;
};

const confirm = async () => {
  if (!selectedTipo.value) return;
  loading.value = true;
  try {
    emit("create", selectedTipo.value);
    visible.value = false;
  } finally {
    loading.value = false;
  }
};

defineExpose({ open });
</script>

<template>
  <Dialog
    v-model:visible="visible"
    header="Nuevo Respaldo"
    :modal="true"
    :draggable="false"
    class="!w-[90vw] !max-w-[480px]"
  >
    <div class="py-4 space-y-4">
      <p class="text-sm text-gray-500 dark:text-gray-400">
        Selecciona el tipo de respaldo que deseas generar.
      </p>

      <div class="grid grid-cols-2 gap-4">
        <button
          type="button"
          class="flex flex-col items-center gap-3 p-6 rounded-2xl border-2 transition-all"
          :class="
            selectedTipo === 'FULL'
              ? 'border-[var(--p-primary-500)] bg-[var(--p-primary-50)] dark:bg-[var(--p-primary-950)]'
              : 'border-gray-200 dark:border-[#333] hover:border-gray-300 dark:hover:border-gray-600'
          "
          @click="selectedTipo = 'FULL'"
        >
          <HardDrive
            class="w-10 h-10"
            :class="
              selectedTipo === 'FULL'
                ? 'text-[var(--p-primary-600)]'
                : 'text-gray-400'
            "
          />
          <span class="font-bold text-sm">Completo</span>
          <span class="text-xs text-gray-400 text-center"
            >Base de datos completa con todas las tablas</span
          >
        </button>

        <button
          type="button"
          class="flex flex-col items-center gap-3 p-6 rounded-2xl border-2 transition-all"
          :class="
            selectedTipo === 'INCREMENTAL'
              ? 'border-[var(--p-primary-500)] bg-[var(--p-primary-50)] dark:bg-[var(--p-primary-950)]'
              : 'border-gray-200 dark:border-[#333] hover:border-gray-300 dark:hover:border-gray-600'
          "
          @click="selectedTipo = 'INCREMENTAL'"
        >
          <Database
            class="w-10 h-10"
            :class="
              selectedTipo === 'INCREMENTAL'
                ? 'text-[var(--p-primary-600)]'
                : 'text-gray-400'
            "
          />
          <span class="font-bold text-sm">Incremental</span>
          <span class="text-xs text-gray-400 text-center"
            >Solo tablas con cambios recientes</span
          >
        </button>
      </div>
    </div>

    <template #footer>
      <div class="flex gap-3 justify-end">
        <Button
          label="Cancelar"
          variant="text"
          @click="visible = false"
          class="!text-gray-400 !font-black !text-xs !uppercase !tracking-widest"
        />
        <Button
          label="Iniciar Respaldo"
          :disabled="!selectedTipo || loading"
          :loading="loading"
          @click="confirm"
          class="!bg-[var(--p-primary-700)] !text-white !border-none !font-black !text-xs !uppercase !tracking-widest !px-6 !py-3 !rounded-xl shadow-lg"
        />
      </div>
    </template>
  </Dialog>
</template>
