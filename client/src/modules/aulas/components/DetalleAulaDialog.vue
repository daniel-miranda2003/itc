<script setup lang="ts">
import { computed } from "vue";
import type { Aula } from "@/modules/aulas/types";
import Dialog from "primevue/dialog";
import Button from "primevue/button";
import Tag from "primevue/tag";
import {
  X,
  DoorOpen,
  MapPin,
  Users,
  Calendar,
  BadgeCheck,
  Code,
} from "lucide-vue-next";

const props = defineProps<{
  aula: Aula | null;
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
              aula?.estado
                ? 'bg-gradient-to-br from-sky-400/20 to-blue-400/20 border border-sky-300/40 dark:border-sky-700/30 text-sky-600 dark:text-sky-400'
                : 'bg-gray-100 dark:bg-[#222] border border-gray-200 dark:border-[#333] text-gray-400'
            "
          >
            <DoorOpen class="w-6 h-6" />
          </div>
          <div>
            <h2
              class="text-lg font-black text-gray-900 dark:text-white leading-none mb-1.5"
            >
              {{ aula?.nombre }}
            </h2>
            <div class="flex items-center gap-2">
              <Tag
                :value="aula?.estado ? 'ACTIVO' : 'INACTIVO'"
                :severity="aula?.estado ? 'success' : 'secondary'"
                class="!text-[9px] !font-black"
              />
              <Tag
                :value="aula?.codigo"
                severity="info"
                class="!text-[9px] !font-black"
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
            class="!text-gray-400 hover:!text-gray-700 dark:hover:!text-gray-200 !p-2"
          >
            <X class="w-5 h-5" />
          </Button>
        </div>
      </div>
    </template>

    <div v-if="aula" class="overflow-auto max-h-[65vh]">
      <div
        class="flex items-center justify-center gap-8 py-6 border-b border-gray-100 dark:border-white/5 bg-gray-50/50 dark:bg-white/[0.02]"
      >
        <div class="text-center">
          <p class="text-3xl font-black text-gray-900 dark:text-white">
            {{ aula.capacidad ?? "—" }}
          </p>
          <p
            class="text-[10px] font-black uppercase tracking-widest text-gray-400 mt-1"
          >
            Capacidad
          </p>
        </div>
        <div class="w-px h-12 bg-gray-200 dark:bg-[#333]" />
        <div class="text-center">
          <div class="flex items-center justify-center gap-1.5">
            <div
              :class="[
                'w-3 h-3 rounded-full',
                aula.estado ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600',
              ]"
            />
            <p
              class="text-sm font-black"
              :class="
                aula.estado
                  ? 'text-green-600 dark:text-green-400'
                  : 'text-gray-400'
              "
            >
              {{ aula.estado ? "En servicio" : "Fuera de servicio" }}
            </p>
          </div>
          <p
            class="text-[10px] font-black uppercase tracking-widest text-gray-400 mt-1"
          >
            Estado
          </p>
        </div>
      </div>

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
              {{ aula.codigo }}
            </p>
          </div>
        </div>

        <div
          class="flex items-start gap-3 p-4 bg-gray-50 dark:bg-[#1a1a1a] rounded-2xl border border-gray-100 dark:border-[#222]"
        >
          <div
            class="w-9 h-9 rounded-xl bg-primary-500/10 flex items-center justify-center shrink-0"
          >
            <Users class="w-4 h-4 text-primary-500" />
          </div>
          <div>
            <p class="text-[10px] font-black uppercase text-gray-400 mb-0.5">
              Capacidad máxima
            </p>
            <p class="text-sm font-bold text-gray-900 dark:text-white">
              {{
                aula.capacidad
                  ? `${aula.capacidad} personas`
                  : "No especificada"
              }}
            </p>
          </div>
        </div>

        <div
          class="col-span-full flex items-start gap-3 p-4 bg-gray-50 dark:bg-[#1a1a1a] rounded-2xl border border-gray-100 dark:border-[#222]"
        >
          <div
            class="w-9 h-9 rounded-xl bg-primary-500/10 flex items-center justify-center shrink-0"
          >
            <MapPin class="w-4 h-4 text-primary-500" />
          </div>
          <div>
            <p class="text-[10px] font-black uppercase text-gray-400 mb-0.5">
              Ubicación
            </p>
            <p class="text-sm font-bold text-gray-900 dark:text-white">
              {{ aula.ubicacion || "Sin ubicación registrada" }}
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
            >{{ aula.creadoEn }}</span
          >
        </div>
        <div class="flex items-center gap-2">
          <BadgeCheck class="w-3.5 h-3.5 text-gray-400" />
          <span class="text-[10px] font-black text-gray-400 uppercase"
            >Actualizado</span
          >
          <span
            class="text-[11px] font-bold text-gray-600 dark:text-gray-300"
            >{{ aula.actualizadoEn }}</span
          >
        </div>
      </div>
    </div>
  </Dialog>
</template>
