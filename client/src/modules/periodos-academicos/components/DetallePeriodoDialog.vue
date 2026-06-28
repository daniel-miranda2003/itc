<script setup lang="ts">
import { computed } from "vue";
import type { PeriodoAcademico } from "@/modules/periodos-academicos/types";
import Dialog from "primevue/dialog";
import Button from "primevue/button";
import Tag from "primevue/tag";
import {
  X,
  CalendarDays,
  Calendar,
  BadgeCheck,
  Star,
  Clock,
} from "lucide-vue-next";

const props = defineProps<{
  periodo: PeriodoAcademico | null;
  visible: boolean;
}>();

const emit = defineEmits<{
  (e: "update:visible", v: boolean): void;
  (e: "edit"): void;
  (e: "set-actual"): void;
}>();

const dialogVisible = computed({
  get: () => props.visible,
  set: (v) => emit("update:visible", v),
});

const duracionDias = computed(() => {
  if (!props.periodo?.fechaInicioRaw || !props.periodo?.fechaFinRaw)
    return null;
  const ini = new Date(props.periodo.fechaInicioRaw);
  const fin = new Date(props.periodo.fechaFinRaw);
  if (isNaN(ini.getTime()) || isNaN(fin.getTime())) return null;
  return Math.round((fin.getTime() - ini.getTime()) / (1000 * 60 * 60 * 24));
});

const duracionMeses = computed(() =>
  duracionDias.value ? Math.round(duracionDias.value / 30) : null,
);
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
              periodo?.esActual
                ? 'bg-gradient-to-br from-emerald-400/20 to-green-400/20 border border-emerald-300/40 dark:border-emerald-700/30 text-emerald-600 dark:text-emerald-400'
                : periodo?.estado
                  ? 'bg-gradient-to-br from-blue-400/20 to-sky-400/20 border border-blue-300/40 dark:border-blue-700/30 text-blue-600 dark:text-blue-400'
                  : 'bg-gray-100 dark:bg-[#222] border border-gray-200 dark:border-[#333] text-gray-400'
            "
          >
            <CalendarDays class="w-6 h-6" />
          </div>
          <div>
            <h2
              class="text-lg font-black text-gray-900 dark:text-white leading-none mb-1.5"
            >
              {{ periodo?.nombre }}
            </h2>
            <div class="flex items-center gap-2 flex-wrap">
              <Tag
                v-if="periodo?.esActual"
                value="GESTIÓN ACTUAL"
                severity="success"
                class="!text-[9px] !font-black"
              />
              <Tag
                :value="periodo?.estado ? 'ACTIVO' : 'INACTIVO'"
                :severity="periodo?.estado ? 'success' : 'secondary'"
                class="!text-[9px] !font-black"
              />
            </div>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <Button
            v-if="!periodo?.esActual"
            @click="emit('set-actual')"
            label="Establecer Actual"
            size="small"
            class="!bg-emerald-600 !text-white !border-none !font-black !text-xs !px-3 !py-2 !rounded-xl"
          />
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

    <div v-if="periodo" class="overflow-auto max-h-[65vh]">
      <div
        class="grid grid-cols-3 border-b border-gray-100 dark:border-white/5"
      >
        <div
          class="flex flex-col items-center py-5 px-3 border-r border-gray-100 dark:border-white/5"
        >
          <span class="text-xl font-black text-gray-900 dark:text-white">{{
            duracionDias ?? "—"
          }}</span>
          <span
            class="text-[10px] font-black uppercase tracking-widest text-gray-400 mt-1"
            >Días</span
          >
        </div>
        <div
          class="flex flex-col items-center py-5 px-3 border-r border-gray-100 dark:border-white/5"
        >
          <span class="text-xl font-black text-gray-900 dark:text-white">{{
            duracionMeses ?? "—"
          }}</span>
          <span
            class="text-[10px] font-black uppercase tracking-widest text-gray-400 mt-1"
            >Meses</span
          >
        </div>
        <div class="flex flex-col items-center py-5 px-3">
          <div class="flex items-center gap-1">
            <Star v-if="periodo.esActual" class="w-4 h-4 text-emerald-500" />
            <span
              class="text-sm font-black"
              :class="
                periodo.esActual
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-gray-400'
              "
            >
              {{ periodo.esActual ? "Sí" : "No" }}
            </span>
          </div>
          <span
            class="text-[10px] font-black uppercase tracking-widest text-gray-400 mt-1"
            >Es Actual</span
          >
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 p-6">
        <div
          class="flex items-start gap-3 p-4 bg-gray-50 dark:bg-[#1a1a1a] rounded-2xl border border-gray-100 dark:border-[#222]"
        >
          <div
            class="w-9 h-9 rounded-xl bg-primary-500/10 flex items-center justify-center shrink-0"
          >
            <Calendar class="w-4 h-4 text-primary-500" />
          </div>
          <div>
            <p class="text-[10px] font-black uppercase text-gray-400 mb-0.5">
              Fecha de Inicio
            </p>
            <p class="text-sm font-bold text-gray-900 dark:text-white">
              {{ periodo.fechaInicio }}
            </p>
          </div>
        </div>

        <div
          class="flex items-start gap-3 p-4 bg-gray-50 dark:bg-[#1a1a1a] rounded-2xl border border-gray-100 dark:border-[#222]"
        >
          <div
            class="w-9 h-9 rounded-xl bg-primary-500/10 flex items-center justify-center shrink-0"
          >
            <Calendar class="w-4 h-4 text-primary-500" />
          </div>
          <div>
            <p class="text-[10px] font-black uppercase text-gray-400 mb-0.5">
              Fecha de Fin
            </p>
            <p class="text-sm font-bold text-gray-900 dark:text-white">
              {{ periodo.fechaFin }}
            </p>
          </div>
        </div>
      </div>

      <div
        class="flex items-center gap-6 px-6 py-4 bg-gray-50/50 dark:bg-white/[0.02] border-t border-gray-100 dark:border-white/5"
      >
        <div class="flex items-center gap-2">
          <Clock class="w-3.5 h-3.5 text-gray-400" />
          <span class="text-[10px] font-black text-gray-400 uppercase"
            >Creado</span
          >
          <span
            class="text-[11px] font-bold text-gray-600 dark:text-gray-300"
            >{{ periodo.creadoEn }}</span
          >
        </div>
        <div class="flex items-center gap-2">
          <BadgeCheck class="w-3.5 h-3.5 text-gray-400" />
          <span class="text-[10px] font-black text-gray-400 uppercase"
            >Actualizado</span
          >
          <span
            class="text-[11px] font-bold text-gray-600 dark:text-gray-300"
            >{{ periodo.actualizadoEn }}</span
          >
        </div>
      </div>
    </div>
  </Dialog>
</template>
