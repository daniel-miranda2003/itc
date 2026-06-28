<script setup lang="ts">
import { computed } from "vue";
import type { FeriadoAcademico } from "@/modules/feriados-academicos/types";
import Dialog from "primevue/dialog";
import Button from "primevue/button";
import Tag from "primevue/tag";
import { X, PartyPopper, Calendar, BadgeCheck } from "lucide-vue-next";

const props = defineProps<{
  item: FeriadoAcademico | null;
  visible: boolean;
}>();

const emit = defineEmits<{
  (e: "update:visible", v: boolean): void;
  (e: "edit"): void;
  (e: "toggleStatus"): void;
}>();

const dialogVisible = computed({
  get: () => props.visible,
  set: (v) => emit("update:visible", v),
});

const meses = [
  { label: "Enero", value: 1 },
  { label: "Febrero", value: 2 },
  { label: "Marzo", value: 3 },
  { label: "Abril", value: 4 },
  { label: "Mayo", value: 5 },
  { label: "Junio", value: 6 },
  { label: "Julio", value: 7 },
  { label: "Agosto", value: 8 },
  { label: "Septiembre", value: 9 },
  { label: "Octubre", value: 10 },
  { label: "Noviembre", value: 11 },
  { label: "Diciembre", value: 12 },
];
const getMesNombre = (mes: number) =>
  meses.find((m) => m.value === mes)?.label || "";
const formatDate = (mes?: number, dia?: number) => {
  if (!mes || !dia) return "";
  return `${dia} de ${getMesNombre(mes)}`;
};
</script>

<template>
  <Dialog
    v-model:visible="dialogVisible"
    :modal="true"
    :draggable="false"
    :closable="false"
    class="!w-[95vw] !max-w-[580px] custom-dialog"
    :pt="{ header: { class: '!p-0 !border-0' }, content: { class: '!p-0' } }"
  >
    <template #header>
      <div
        class="flex items-center justify-between w-full px-6 pt-6 pb-4 border-b border-gray-100 dark:border-white/5"
      >
        <div class="flex items-center gap-4">
          <div
            class="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
            :class="
              item?.estado
                ? 'bg-[#1D9E75]/10 border border-[#1D9E75]/20 text-[#1D9E75]'
                : 'bg-gray-100 dark:bg-[#222] border border-gray-200 dark:border-[#333] text-gray-400'
            "
          >
            <PartyPopper class="w-6 h-6" />
          </div>
          <div>
            <h2
              class="text-lg font-black text-gray-900 dark:text-white leading-none mb-1.5"
            >
              {{ item?.nombre }}
            </h2>
            <div class="flex items-center gap-2">
              <Tag
                :value="item?.estado ? 'ACTIVO' : 'INACTIVO'"
                :severity="item?.estado ? 'success' : 'secondary'"
                class="!text-[9px] !font-black cursor-pointer"
                @click="emit('toggleStatus')"
              />
              <span class="text-xs text-gray-400">Feriado Académico</span>
            </div>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <Button
            @click="emit('edit')"
            label="Editar"
            size="small"
            class="!bg-gray-900 dark:!bg-white !text-white dark:!text-gray-900 !border-none !font-black !text-xs !px-4 !py-2 !rounded-xl"
          />
          <Button
            @click="dialogVisible = false"
            variant="text"
            rounded
            class="!text-gray-400 !p-2"
          >
            <X class="w-5 h-5" />
          </Button>
        </div>
      </div>
    </template>

    <div v-if="item" class="overflow-y-auto overflow-x-hidden max-h-[70vh]">
      <div
        class="flex flex-col items-center justify-center py-10 px-6 border-b border-gray-100 dark:border-white/5"
      >
        <div
          class="w-16 h-16 rounded-full bg-gray-50 dark:bg-[#1a1a1a] flex items-center justify-center mb-4 border border-gray-100 dark:border-[#262626]"
        >
          <Calendar class="w-8 h-8 text-gray-400" />
        </div>
        <p
          class="text-sm font-black text-gray-400 uppercase tracking-widest mb-1"
        >
          Fecha Recurrente
        </p>
        <p class="text-2xl font-black text-gray-900 dark:text-white">
          {{ formatDate(item.mes, item.dia) }}
        </p>
      </div>

      <div
        class="flex items-center gap-6 px-6 py-4 bg-gray-50/50 dark:bg-white/[0.02] border-t border-gray-100 dark:border-white/5"
      >
        <div class="flex items-center gap-2">
          <Calendar class="w-3.5 h-3.5 text-gray-400" />
          <span class="text-[10px] font-black text-gray-400 uppercase"
            >Creado</span
          >
          <span
            class="text-[11px] font-bold text-gray-600 dark:text-gray-300"
            >{{ item.creadoEn }}</span
          >
        </div>
        <div class="flex items-center gap-2">
          <BadgeCheck class="w-3.5 h-3.5 text-gray-400" />
          <span class="text-[10px] font-black text-gray-400 uppercase"
            >Actualizado</span
          >
          <span
            class="text-[11px] font-bold text-gray-600 dark:text-gray-300"
            >{{ item.actualizadoEn }}</span
          >
        </div>
      </div>
    </div>
  </Dialog>
</template>
