<script setup lang="ts">
import { computed } from "vue";
import type { Modalidad } from "@/modules/modalidades/types";
import Dialog from "primevue/dialog";
import Button from "primevue/button";
import Tag from "primevue/tag";
import { X, BookOpen, Clock, Calendar, BadgeCheck } from "lucide-vue-next";

const props = defineProps<{
  modalidad: Modalidad | null;
  visible: boolean;
}>();

const emit = defineEmits<{
  (e: "update:visible", v: boolean): void;
  (e: "edit"): void;
}>();

const dialogVisible = computed({
  get: () => props.visible,
  set: (v) => emit("update:visible", v),
});

</script>

<template>
  <Dialog
    v-model:visible="dialogVisible"
    :modal="true"
    :draggable="false"
    :closable="false"
    class="!w-[95vw] !max-w-[500px] custom-dialog"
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
              modalidad?.estado
                ? 'bg-gradient-to-br from-orange-400/20 to-amber-400/20 border border-orange-300/40 dark:border-orange-700/30 text-orange-600 dark:text-orange-400'
                : 'bg-gray-100 dark:bg-[#222] border border-gray-200 dark:border-[#333] text-gray-400'
            "
          >
            <BookOpen class="w-6 h-6" />
          </div>
          <div>
            <h2
              class="text-lg font-black text-gray-900 dark:text-white leading-none mb-1.5"
            >
              {{ modalidad?.nombre }}
            </h2>
            <div class="flex items-center gap-2">
              <Tag
                :value="modalidad?.estado ? 'ACTIVO' : 'INACTIVO'"
                :severity="modalidad?.estado ? 'success' : 'secondary'"
                class="!text-[9px] !font-black"
              />
              <span
                v-if="modalidad?.duracionMeses"
                class="text-xs text-gray-400"
                >{{ modalidad.duracionMeses }} meses</span
              >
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

    <div v-if="modalidad" class="overflow-auto max-h-[60vh]">
      <div
        class="flex items-center justify-center py-8 border-b border-gray-100 dark:border-white/5 bg-gray-50/50 dark:bg-white/[0.02]"
      >
        <div class="text-center">
          <div class="flex items-center justify-center gap-3 mb-2">
            <Clock class="w-8 h-8 text-orange-500" />
            <span class="text-5xl font-black text-gray-900 dark:text-white">{{
              modalidad.duracionMeses
            }}</span>
          </div>
          <p class="text-sm font-bold text-gray-500 dark:text-gray-400">
            meses de duración
          </p>
          <p
            class="text-[10px] font-black uppercase tracking-widest text-gray-400 mt-1"
          >
            ≈ {{ Math.round(modalidad.duracionMeses / 3) }} trimestres ·
            {{ (modalidad.duracionMeses / 12).toFixed(1) }} años
          </p>
        </div>
      </div>

      <div class="p-6">
        <div
          class="flex items-start gap-3 p-4 bg-gray-50 dark:bg-[#1a1a1a] rounded-2xl border border-gray-100 dark:border-[#222]"
        >
          <div
            :class="[
              'w-3 h-3 rounded-full shrink-0 mt-1',
              modalidad.estado ? 'bg-green-500' : 'bg-gray-400',
            ]"
          />
          <div>
            <p class="text-[10px] font-black uppercase text-gray-400 mb-0.5">
              Estado de la modalidad
            </p>
            <p
              class="text-sm font-bold"
              :class="
                modalidad.estado
                  ? 'text-green-600 dark:text-green-400'
                  : 'text-gray-400'
              "
            >
              {{
                modalidad.estado
                  ? "Activa — disponible para asignar a cursos"
                  : "Inactiva — no disponible para nuevos cursos"
              }}
            </p>
          </div>
        </div>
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
            >{{ modalidad.creadoEn }}</span
          >
        </div>
        <div class="flex items-center gap-2">
          <BadgeCheck class="w-3.5 h-3.5 text-gray-400" />
          <span class="text-[10px] font-black text-gray-400 uppercase"
            >Actualizado</span
          >
          <span
            class="text-[11px] font-bold text-gray-600 dark:text-gray-300"
            >{{ modalidad.actualizadoEn }}</span
          >
        </div>
      </div>
    </div>
  </Dialog>
</template>
