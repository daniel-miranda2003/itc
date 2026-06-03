<script setup lang="ts">
import { computed } from "vue";
import type { Docente } from "@/modules/docentes/types";
import Dialog from "primevue/dialog";
import Button from "primevue/button";
import Tag from "primevue/tag";
import {
  X,
  Mail,
  Phone,
  MapPin,
  Calendar,
  GraduationCap,
  Briefcase,
  BadgeCheck,
  Hash,
} from "lucide-vue-next";
import { GENERO_LABEL } from "@/shared/constants/enums";

const props = defineProps<{
  docente: Docente | null;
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

const nombreCompleto = computed(() => {
  if (!props.docente) return "";
  return [
    props.docente.nombre,
    props.docente.apellido,
    props.docente.segundoApellido,
  ]
    .filter(Boolean)
    .join(" ");
});
</script>

<template>
  <Dialog
    v-model:visible="dialogVisible"
    :modal="true"
    :draggable="false"
    :closable="false"
    class="!w-[95vw] !max-w-[720px] custom-dialog"
    :pt="{ header: { class: '!p-0 !border-0' }, content: { class: '!p-0' } }"
  >
    <template #header>
      <div
        class="flex items-center justify-between w-full px-6 pt-6 pb-4 border-b border-gray-100 dark:border-white/5"
      >
        <div class="flex items-center gap-4">
          <div
            class="w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xl shrink-0"
            :class="
              docente?.estado
                ? 'bg-gradient-to-br from-emerald-400/20 to-teal-400/20 border border-emerald-300/40 dark:border-emerald-700/30 text-emerald-600 dark:text-emerald-400'
                : 'bg-gray-100 dark:bg-[#222] border border-gray-200 dark:border-[#333] text-gray-400'
            "
          >
            {{ (docente?.nombre?.charAt(0) ?? "D").toUpperCase() }}
          </div>
          <div>
            <h2
              class="text-lg font-black text-gray-900 dark:text-white leading-none mb-1.5"
            >
              {{ nombreCompleto }}
            </h2>
            <div class="flex items-center gap-2 flex-wrap">
              <Tag
                :value="docente?.estado ? 'ACTIVO' : 'INACTIVO'"
                :severity="docente?.estado ? 'success' : 'secondary'"
                class="!text-[9px] !font-black"
              />
              <span
                v-if="docente?.gradoAcademico"
                class="text-xs text-gray-400"
                >{{ docente.gradoAcademico }}</span
              >
              <span v-if="docente?.especialidad" class="text-xs text-gray-400"
                >· {{ docente.especialidad }}</span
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
            class="!text-gray-400 hover:!text-gray-700 dark:hover:!text-gray-200 !p-2"
          >
            <X class="w-5 h-5" />
          </Button>
        </div>
      </div>
    </template>
    <div v-if="docente" class="overflow-auto max-h-[70vh]">
      <div
        class="grid grid-cols-2 border-b border-gray-100 dark:border-white/5"
      >
        <div
          class="flex flex-col items-center py-4 px-3 border-r border-gray-100 dark:border-white/5"
        >
          <span
            class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1"
            >Carnet</span
          >
          <span class="text-sm font-black text-gray-900 dark:text-white">{{
            docente.ci
          }}</span>
        </div>
        <div class="flex flex-col items-center py-4 px-3">
          <span
            class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1"
            >Género</span
          >
          <span class="text-sm font-black text-gray-900 dark:text-white">{{
            GENERO_LABEL[docente.genero] ?? docente.genero
          }}</span>
        </div>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 p-6">
        <div
          class="flex items-start gap-3 p-4 bg-gray-50 dark:bg-[#1a1a1a] rounded-2xl border border-gray-100 dark:border-[#222]"
        >
          <div
            class="w-9 h-9 rounded-xl bg-primary-500/10 flex items-center justify-center shrink-0 mt-0.5"
          >
            <Mail class="w-4 h-4 text-primary-500" />
          </div>
          <div>
            <p class="text-[10px] font-black uppercase text-gray-400 mb-0.5">
              Correo
            </p>
            <p
              class="text-sm font-bold text-gray-900 dark:text-white break-all"
            >
              {{ docente.correo || "—" }}
            </p>
          </div>
        </div>

        <div
          class="flex items-start gap-3 p-4 bg-gray-50 dark:bg-[#1a1a1a] rounded-2xl border border-gray-100 dark:border-[#222]"
        >
          <div
            class="w-9 h-9 rounded-xl bg-primary-500/10 flex items-center justify-center shrink-0 mt-0.5"
          >
            <Phone class="w-4 h-4 text-primary-500" />
          </div>
          <div>
            <p class="text-[10px] font-black uppercase text-gray-400 mb-0.5">
              Teléfono
            </p>
            <p class="text-sm font-bold text-gray-900 dark:text-white">
              {{ docente.telefono || "—" }}
            </p>
          </div>
        </div>

        <div
          class="flex items-start gap-3 p-4 bg-gray-50 dark:bg-[#1a1a1a] rounded-2xl border border-gray-100 dark:border-[#222]"
        >
          <div
            class="w-9 h-9 rounded-xl bg-primary-500/10 flex items-center justify-center shrink-0 mt-0.5"
          >
            <GraduationCap class="w-4 h-4 text-primary-500" />
          </div>
          <div>
            <p class="text-[10px] font-black uppercase text-gray-400 mb-0.5">
              Grado Académico
            </p>
            <p class="text-sm font-bold text-gray-900 dark:text-white">
              {{ docente.gradoAcademico || "Sin grado registrado" }}
            </p>
          </div>
        </div>
        <div
          class="flex items-start gap-3 p-4 bg-gray-50 dark:bg-[#1a1a1a] rounded-2xl border border-gray-100 dark:border-[#222]"
        >
          <div
            class="w-9 h-9 rounded-xl bg-primary-500/10 flex items-center justify-center shrink-0 mt-0.5"
          >
            <Briefcase class="w-4 h-4 text-primary-500" />
          </div>
          <div>
            <p class="text-[10px] font-black uppercase text-gray-400 mb-0.5">
              Especialidad
            </p>
            <p class="text-sm font-bold text-gray-900 dark:text-white">
              {{ docente.especialidad || "Sin especialidad registrada" }}
            </p>
          </div>
        </div>
        <div
          class="flex items-start gap-3 p-4 bg-gray-50 dark:bg-[#1a1a1a] rounded-2xl border border-gray-100 dark:border-[#222]"
        >
          <div
            class="w-9 h-9 rounded-xl bg-primary-500/10 flex items-center justify-center shrink-0 mt-0.5"
          >
            <Calendar class="w-4 h-4 text-primary-500" />
          </div>
          <div>
            <p class="text-[10px] font-black uppercase text-gray-400 mb-0.5">
              Nacimiento
            </p>
            <p class="text-sm font-bold text-gray-900 dark:text-white">
              {{ docente.fechaNacimiento }}
            </p>
          </div>
        </div>
        <div
          v-if="docente.lugarNacimiento"
          class="flex items-start gap-3 p-4 bg-gray-50 dark:bg-[#1a1a1a] rounded-2xl border border-gray-100 dark:border-[#222]"
        >
          <div
            class="w-9 h-9 rounded-xl bg-primary-500/10 flex items-center justify-center shrink-0 mt-0.5"
          >
            <MapPin class="w-4 h-4 text-primary-500" />
          </div>
          <div>
            <p class="text-[10px] font-black uppercase text-gray-400 mb-0.5">
              Lugar de Nacimiento
            </p>
            <p class="text-sm font-bold text-gray-900 dark:text-white">
              {{ docente.lugarNacimiento }}
            </p>
          </div>
        </div>
      </div>
      <div
        class="flex items-center gap-6 px-6 py-4 bg-gray-50/50 dark:bg-white/[0.02] border-t border-gray-100 dark:border-white/5"
      >
        <div class="flex items-center gap-2">
          <Hash class="w-3.5 h-3.5 text-gray-400" />
          <span class="text-[10px] font-black text-gray-400 uppercase"
            >Registrado</span
          >
          <span
            class="text-[11px] font-bold text-gray-600 dark:text-gray-300"
            >{{ docente.creadoEn }}</span
          >
        </div>
        <div class="flex items-center gap-2">
          <BadgeCheck class="w-3.5 h-3.5 text-gray-400" />
          <span class="text-[10px] font-black text-gray-400 uppercase"
            >Actualizado</span
          >
          <span
            class="text-[11px] font-bold text-gray-600 dark:text-gray-300"
            >{{ docente.actualizadoEn }}</span
          >
        </div>
      </div>
    </div>
  </Dialog>
</template>
