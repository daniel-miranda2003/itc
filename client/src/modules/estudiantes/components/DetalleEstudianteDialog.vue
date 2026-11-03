<script setup lang="ts">
import { computed } from "vue";
import type { Estudiante } from "@/modules/estudiantes/types";
import Dialog from "primevue/dialog";
import Button from "primevue/button";
import Tag from "primevue/tag";
import {
  X,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Hash,
  BadgeCheck,
  BookOpen,
  Clock,
  GraduationCap,
} from "lucide-vue-next";
import { GENERO_LABEL } from "@/shared/constants/enums";

const props = defineProps<{
  estudiante: Estudiante | null;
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
  if (!props.estudiante) return "";
  return [
    props.estudiante.apellido,
    props.estudiante.segundoApellido,
    props.estudiante.nombre,
  ]
    .filter(Boolean)
    .join(" ");
});

const turnosLabels: Record<string, string> = {
  MANANA: "Mañana",
  TARDE: "Tarde",
  NOCHE: "Noche",
};

const diasLabels: Record<string, string> = {
  LUNES: "Lun",
  MARTES: "Mar",
  MIERCOLES: "Mié",
  JUEVES: "Jue",
  VIERNES: "Vie",
  SABADO: "Sáb",
  DOMINGO: "Dom",
};

const formatFecha = (raw?: string) => {
  if (!raw) return "—";
  try {
    return new Date(raw).toLocaleDateString("es-BO", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return raw;
  }
};
</script>

<template>
  <Dialog
    v-model:visible="dialogVisible"
    :modal="true"
    :draggable="false"
    :closable="false"
    class="!w-[95vw] !max-w-[800px] custom-dialog"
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
              estudiante?.estado
                ? 'bg-gradient-to-br from-emerald-400/20 to-teal-400/20 border border-emerald-300/40 dark:border-emerald-700/30 text-emerald-600 dark:text-emerald-400'
                : 'bg-gray-100 dark:bg-[#222] border border-gray-200 dark:border-[#333] text-gray-400'
            "
          >
            {{ ((estudiante?.apellido?.charAt(0) ?? '') + (estudiante?.nombre?.charAt(0) ?? '')).toUpperCase() || 'E' }}
          </div>
          <div>
            <h2
              class="text-lg font-black text-gray-900 dark:text-white leading-none mb-1.5"
            >
              {{ nombreCompleto }}
            </h2>
            <div class="flex items-center gap-2 flex-wrap">
              <Tag
                :value="estudiante?.estado ? 'ACTIVO' : 'INACTIVO'"
                :severity="estudiante?.estado ? 'success' : 'secondary'"
                class="!text-[9px] !font-black"
              />
              <span v-if="estudiante?.ci" class="text-xs text-gray-400"
                >CI: {{ estudiante.ci }}</span
              >
              <span v-if="estudiante?.appUsuario" class="text-xs text-gray-400"
                >Usuario: {{ estudiante.appUsuario }}</span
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
    <div v-if="estudiante" class="overflow-auto max-h-[75vh]">
      <div
        class="grid grid-cols-2 sm:grid-cols-4 border-b border-gray-100 dark:border-white/5"
      >
        <div
          class="flex flex-col items-center py-4 px-3 border-r border-gray-100 dark:border-white/5"
        >
          <span
            class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1"
            >Carnet</span
          >
          <span class="text-sm font-black text-gray-900 dark:text-white">{{
            estudiante.ci || "—"
          }}</span>
        </div>
        <div
          class="flex flex-col items-center py-4 px-3 border-r border-gray-100 dark:border-white/5"
        >
          <span
            class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1"
            >Género</span
          >
          <span class="text-sm font-black text-gray-900 dark:text-white">{{
            GENERO_LABEL[estudiante.genero] ?? estudiante.genero
          }}</span>
        </div>
        <div
          class="flex flex-col items-center py-4 px-3 border-r border-gray-100 dark:border-white/5"
        >
          <span
            class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1"
            >Nacimiento</span
          >
          <span class="text-sm font-black text-gray-900 dark:text-white">{{
            formatFecha(estudiante.fechaNacimientoRaw)
          }}</span>
        </div>
        <div class="flex flex-col items-center py-4 px-3">
          <span
            class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1"
            >Usuario App</span
          >
          <span class="text-sm font-black text-gray-900 dark:text-white">{{
            estudiante.appUsuario || "—"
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
              {{ estudiante.correo || "—" }}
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
              {{ estudiante.telefono || "—" }}
            </p>
          </div>
        </div>
        <div
          v-if="estudiante.lugarNacimiento"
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
              {{ estudiante.lugarNacimiento }}
            </p>
          </div>
        </div>
        <div
          class="flex items-start gap-3 p-4 bg-gray-50 dark:bg-[#1a1a1a] rounded-2xl border border-gray-100 dark:border-[#222]"
        >
          <div
            class="w-9 h-9 rounded-xl bg-primary-500/10 flex items-center justify-center shrink-0 mt-0.5"
          >
            <BadgeCheck class="w-4 h-4 text-primary-500" />
          </div>
          <div>
            <p class="text-[10px] font-black uppercase text-gray-400 mb-0.5">
              Código QR
            </p>
            <p
              class="text-sm font-bold text-gray-900 dark:text-white break-all font-mono text-xs"
            >
              {{ estudiante.codigoQr?.slice(0, 16) || "—" }}...
            </p>
          </div>
        </div>
      </div>

      <div v-if="estudiante.contactos?.length" class="px-6 pb-6">
        <div class="flex items-center gap-3 mb-4">
          <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
          <h4
            class="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.3em] px-2"
          >
            Contactos de Emergencia
          </h4>
          <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div
            v-for="c in estudiante.contactos"
            :key="c.id"
            class="p-3 bg-white dark:bg-[#1a1a1a] rounded-xl border border-gray-100 dark:border-white/5"
          >
            <p class="text-sm font-bold text-gray-700 dark:text-gray-300">
              {{ c.nombreCompleto }}
            </p>
            <p class="text-xs text-gray-400">
              {{ c.relacion }} · {{ c.telefono }}
            </p>
          </div>
        </div>
      </div>

      <div v-if="estudiante.matriculas?.length" class="px-6 pb-6">
        <div class="flex items-center gap-3 mb-4">
          <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
          <h4
            class="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.3em] px-2"
          >
            Historial de Matrículas
          </h4>
          <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
        </div>
        <div class="space-y-3">
          <div
            v-for="m in estudiante.matriculas"
            :key="m.id"
            class="p-4 bg-white dark:bg-[#1a1a1a] rounded-2xl border border-gray-100 dark:border-white/10"
          >
            <div class="flex items-start justify-between gap-4 mb-3">
              <div class="flex items-center gap-3">
                <div
                  class="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/20 flex items-center justify-center shrink-0"
                >
                  <BookOpen
                    class="w-5 h-5 text-primary-600 dark:text-primary-400"
                  />
                </div>
                <div>
                  <p class="text-sm font-bold text-gray-800 dark:text-white">
                    {{ m.paralelo?.cursos?.nombre || "Curso" }}
                  </p>
                  <p class="text-xs text-gray-400">
                    {{ m.paralelo?.nombre }} ·
                    {{
                      turnosLabels[m.paralelo?.turno || ""] || m.paralelo?.turno
                    }}
                  </p>
                </div>
              </div>
              <Tag
                :value="m.estado ? 'Activo' : 'Inactivo'"
                :severity="m.estado ? 'success' : 'secondary'"
                class="!text-[9px] !font-black shrink-0"
              />
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
              <div>
                <p
                  class="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-0.5"
                >
                  Docente
                </p>
                <p class="text-xs font-bold text-gray-700 dark:text-gray-300">
                  {{
                    m.paralelo?.docente
                      ? `${m.paralelo.docente.nombre} ${m.paralelo.docente.apellido}`
                      : "—"
                  }}
                </p>
              </div>
              <div>
                <p
                  class="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-0.5"
                >
                  Matriculado
                </p>
                <p class="text-xs font-bold text-gray-700 dark:text-gray-300">
                  {{ m.creadoEn }}
                </p>
              </div>
            </div>

            <div v-if="m.paralelo?.horarios?.length">
              <p
                class="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2"
              >
                Horarios
              </p>
              <div class="flex flex-wrap gap-1.5">
                <span
                  v-for="h in m.paralelo.horarios"
                  :key="h.id"
                  class="inline-flex items-center gap-1 bg-gray-50 dark:bg-white/5 rounded-lg px-2.5 py-1 text-[11px] font-semibold text-gray-600 dark:text-gray-300"
                >
                  <Calendar class="w-3 h-3 text-primary-400" />
                  {{ diasLabels[h.diaSemana] || h.diaSemana }}
                  <Clock class="w-3 h-3 text-primary-400 ml-0.5" />
                  {{ h.horaInicio }}-{{ h.horaFin }}
                  <span v-if="h.aula" class="text-gray-400"
                    >· {{ h.aula.codigo }}</span
                  >
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-if="!estudiante.matriculas?.length" class="px-6 pb-6">
        <div class="flex items-center gap-3 mb-4">
          <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
          <h4
            class="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.3em] px-2"
          >
            Historial de Matrículas
          </h4>
          <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
        </div>
        <div class="text-center py-8 text-gray-400 dark:text-gray-500">
          <GraduationCap class="w-10 h-10 mx-auto mb-2 opacity-50" />
          <p class="text-sm font-medium">Sin matrículas registradas</p>
          <p class="text-xs mt-1">
            El estudiante aún no se ha inscrito en ningún curso.
          </p>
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
            >{{ estudiante.creadoEn }}</span
          >
        </div>
        <div class="flex items-center gap-2">
          <BadgeCheck class="w-3.5 h-3.5 text-gray-400" />
          <span class="text-[10px] font-black text-gray-400 uppercase"
            >Actualizado</span
          >
          <span
            class="text-[11px] font-bold text-gray-600 dark:text-gray-300"
            >{{ estudiante.actualizadoEn }}</span
          >
        </div>
      </div>
    </div>
  </Dialog>
</template>
