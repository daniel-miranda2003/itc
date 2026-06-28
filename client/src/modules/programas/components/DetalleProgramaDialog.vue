<script setup lang="ts">
import { computed } from "vue";
import type { Programa } from "@/modules/programas/types";
import Dialog from "primevue/dialog";
import Button from "primevue/button";
import Tag from "primevue/tag";
import {
  X,
  GraduationCap,
  Code,
  Hash,
  Calendar,
  BadgeCheck,
} from "lucide-vue-next";

const props = defineProps<{
  programa: Programa | null;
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
    class="!w-[95vw] !max-w-[520px] custom-dialog"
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
              programa?.estado
                ? 'bg-gradient-to-br from-violet-400/20 to-purple-400/20 border border-violet-300/40 dark:border-violet-700/30 text-violet-600 dark:text-violet-400'
                : 'bg-gray-100 dark:bg-[#222] border border-gray-200 dark:border-[#333] text-gray-400'
            "
          >
            <GraduationCap class="w-6 h-6" />
          </div>
          <div>
            <h2
              class="text-lg font-black text-gray-900 dark:text-white leading-none mb-1.5"
            >
              {{ programa?.nombre }}
            </h2>
            <div class="flex items-center gap-2">
              <Tag
                :value="programa?.estado ? 'ACTIVO' : 'INACTIVO'"
                :severity="programa?.estado ? 'success' : 'secondary'"
                class="!text-[9px] !font-black"
              />
              <Tag
                :value="programa?.codigo"
                severity="secondary"
                class="!text-[9px] !font-black font-mono"
              />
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

    <div v-if="programa" class="overflow-auto max-h-[60vh]">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 p-6">
        <div
          class="flex items-start gap-3 p-4 bg-gray-50 dark:bg-[#1a1a1a] rounded-2xl border border-gray-100 dark:border-[#222]"
        >
          <div
            class="w-9 h-9 rounded-xl bg-primary-500/10 flex items-center justify-center shrink-0"
          >
            <Code class="w-4 h-4 text-primary-500" />
          </div>
          <div>
            <p class="text-[10px] font-black uppercase text-gray-400 mb-0.5">
              Código
            </p>
            <p
              class="text-sm font-black text-gray-900 dark:text-white font-mono"
            >
              {{ programa.codigo }}
            </p>
          </div>
        </div>

        <div
          class="flex items-start gap-3 p-4 bg-gray-50 dark:bg-[#1a1a1a] rounded-2xl border border-gray-100 dark:border-[#222]"
        >
          <div
            class="w-9 h-9 rounded-xl bg-green-500/10 flex items-center justify-center shrink-0"
          >
            <div
              :class="[
                'w-3 h-3 rounded-full',
                programa.estado ? 'bg-green-500' : 'bg-gray-400',
              ]"
            />
          </div>
          <div>
            <p class="text-[10px] font-black uppercase text-gray-400 mb-0.5">
              Estado
            </p>
            <p
              class="text-sm font-bold"
              :class="
                programa.estado
                  ? 'text-green-600 dark:text-green-400'
                  : 'text-gray-400'
              "
            >
              {{ programa.estado ? "Activo" : "Inactivo" }}
            </p>
          </div>
        </div>

        <div
          class="col-span-full flex items-start gap-3 p-4 bg-gray-50 dark:bg-[#1a1a1a] rounded-2xl border border-gray-100 dark:border-[#222]"
        >
          <div
            class="w-9 h-9 rounded-xl bg-primary-500/10 flex items-center justify-center shrink-0"
          >
            <Hash class="w-4 h-4 text-primary-500" />
          </div>
          <div>
            <p class="text-[10px] font-black uppercase text-gray-400 mb-0.5">
              Nombre completo
            </p>
            <p class="text-base font-black text-gray-900 dark:text-white">
              {{ programa.nombre }}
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
            >Registrado</span
          >
          <span
            class="text-[11px] font-bold text-gray-600 dark:text-gray-300"
            >{{ programa.creadoEn }}</span
          >
        </div>
        <div class="flex items-center gap-2">
          <BadgeCheck class="w-3.5 h-3.5 text-gray-400" />
          <span class="text-[10px] font-black text-gray-400 uppercase"
            >Actualizado</span
          >
          <span
            class="text-[11px] font-bold text-gray-600 dark:text-gray-300"
            >{{ programa.actualizadoEn }}</span
          >
        </div>
      </div>
    </div>
  </Dialog>
</template>
