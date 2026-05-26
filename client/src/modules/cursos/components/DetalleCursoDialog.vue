<script setup lang="ts">
import { computed } from "vue";
import type { Curso } from "@/modules/cursos/types";
import Dialog from "primevue/dialog";
import Button from "primevue/button";
import Tag from "primevue/tag";
import Tabs from "primevue/tabs";
import TabList from "primevue/tablist";
import Tab from "primevue/tab";
import TabPanels from "primevue/tabpanels";
import TabPanel from "primevue/tabpanel";
import {
  X,
  Clock,
  Users,
  User,
  BookOpen,
  Calendar,
  Building2,
  GraduationCap,
  AlertCircle,
  DollarSign,
  Layers,
  FileText,
  Hash,
} from "lucide-vue-next";
import {
  DIA_LABEL,
  DIA_FULL,
  TURNO_LABEL,
  TURNO_COLOR,
} from "@/shared/constants/enums";

const props = defineProps<{
  curso: Curso | null;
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

const totalHorarios = computed(() => {
  if (!props.curso?.paralelos) return 0;
  return props.curso.paralelos.reduce(
    (acc, p) => acc + (p.horarios?.length ?? 0),
    0,
  );
});

const totalEstudiantes = computed(() => {
  if (!props.curso?.paralelos) return 0;
  return props.curso.paralelos.reduce(
    (acc, p) => acc + (p.capacidadMaxima ?? 0),
    0,
  );
});

</script>

<template>
  <Dialog
    v-model:visible="dialogVisible"
    :modal="true"
    :draggable="false"
    :closable="false"
    class="!w-[95vw] !max-w-[860px] custom-dialog"
    :pt="{ header: { class: '!p-0 !border-0' }, content: { class: '!p-0' } }"
  >
    <template #header>
      <div
        class="flex items-center justify-between w-full px-6 pt-6 pb-4 border-b border-gray-100 dark:border-white/5"
      >
        <div class="flex items-center gap-4">
          <div
            class="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 dark:from-indigo-500/20 dark:to-purple-500/20 border border-indigo-200/50 dark:border-indigo-700/30 flex items-center justify-center shrink-0"
          >
            <GraduationCap
              class="w-6 h-6 text-primary-600 dark:text-primary-400"
            />
          </div>
          <div>
            <h2
              class="text-lg font-black text-gray-900 dark:text-white leading-none mb-1.5"
            >
              {{ curso?.nombre }}
            </h2>
            <div class="flex items-center gap-2 flex-wrap">
              <Tag
                :value="curso?.estado ? 'ACTIVO' : 'INACTIVO'"
                :severity="curso?.estado ? 'success' : 'secondary'"
                class="!text-[9px] !font-black"
              />
              <span class="text-xs text-gray-400 font-medium">{{
                curso?.modalidad?.nombre
              }}</span>
              <span class="text-gray-300 dark:text-gray-600">·</span>
              <span class="text-xs text-gray-400 font-medium">{{
                curso?.periodo?.nombre
              }}</span>
            </div>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <Button
            @click="emit('edit')"
            label="Editar"
            size="small"
            class="!bg-gray-900 dark:!bg-white !text-white dark:!text-gray-900 !border-none !font-black !text-xs !px-4 !py-2 !rounded-xl transition-colors"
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

    <div v-if="curso" class="overflow-auto max-h-[75vh]">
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
            <Layers class="w-4 h-4" />
            <span class="text-xl font-black">{{
              curso.paralelos?.length ?? 0
            }}</span>
          </div>
          <span
            class="text-[10px] font-black uppercase tracking-widest text-gray-400"
            >Paralelos</span
          >
        </div>
        <div
          class="flex flex-col items-center justify-center py-5 px-4 border-r border-gray-100 dark:border-white/5"
        >
          <div
            class="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 mb-1"
          >
            <Clock class="w-4 h-4" />
            <span class="text-xl font-black">{{ totalHorarios }}</span>
          </div>
          <span
            class="text-[10px] font-black uppercase tracking-widest text-gray-400"
            >Bloques</span
          >
        </div>
        <div
          class="flex flex-col items-center justify-center py-5 px-4 border-r border-gray-100 dark:border-white/5"
        >
          <div
            class="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 mb-1"
          >
            <Users class="w-4 h-4" />
            <span class="text-xl font-black">{{ totalEstudiantes }}</span>
          </div>
          <span
            class="text-[10px] font-black uppercase tracking-widest text-gray-400"
            >Cupos</span
          >
        </div>
        <div class="flex flex-col items-center justify-center py-5 px-4">
          <div
            class="flex items-center gap-1.5 text-green-600 dark:text-green-400 mb-1"
          >
            <DollarSign class="w-4 h-4" />
            <span class="text-xl font-black">{{ curso.costo }}</span>
          </div>
          <span
            class="text-[10px] font-black uppercase tracking-widest text-gray-400"
            >Costo Bs.</span
          >
        </div>
      </div>

      <!-- Meta info grid -->
      <div
        class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 px-6 py-4 border-b border-gray-100 dark:border-white/5 bg-gray-50/50 dark:bg-white/[0.02]"
      >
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
              Vigencia
            </p>
            <p class="text-xs font-bold text-gray-900 dark:text-white">
              {{ curso.fechaInicio }}
              <span class="text-gray-400 mx-1">—</span>
              {{ curso.fechaFin || "Indefinido" }}
            </p>
          </div>
        </div>
        <div class="flex items-center gap-3">
          <div
            class="w-8 h-8 rounded-xl bg-gray-100 dark:bg-[#222] flex items-center justify-center shrink-0"
          >
            <BookOpen class="w-4 h-4 text-gray-400" />
          </div>
          <div>
            <p
              class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-0.5"
            >
              Programa
            </p>
            <p class="text-xs font-bold text-gray-900 dark:text-white">
              {{ curso.programa?.nombre ?? "—" }}
            </p>
          </div>
        </div>
        <div v-if="curso.descripcion" class="flex items-center gap-3">
          <div
            class="w-8 h-8 rounded-xl bg-gray-100 dark:bg-[#222] flex items-center justify-center shrink-0"
          >
            <FileText class="w-4 h-4 text-gray-400" />
          </div>
          <div>
            <p
              class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-0.5"
            >
              Descripción
            </p>
            <p
              class="text-xs font-medium text-gray-700 dark:text-gray-300 line-clamp-2"
            >
              {{ curso.descripcion }}
            </p>
          </div>
        </div>
        <div class="flex items-center gap-3">
          <div
            class="w-8 h-8 rounded-xl bg-gray-100 dark:bg-[#222] flex items-center justify-center shrink-0"
          >
            <Hash class="w-4 h-4 text-gray-400" />
          </div>
          <div>
            <p
              class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-0.5"
            >
              Creado
            </p>
            <p class="text-xs font-bold text-gray-900 dark:text-white">
              {{ curso.creadoEn }}
            </p>
          </div>
        </div>
      </div>

      <!-- Paralelos -->
      <div class="px-6 pt-5 pb-6">
        <p
          class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3"
        >
          Paralelos ({{ curso.paralelos?.length ?? 0 }})
        </p>

        <div
          v-if="!curso.paralelos?.length"
          class="flex items-center gap-3 p-4 bg-amber-50 dark:bg-amber-900/10 rounded-xl border border-amber-200 dark:border-amber-800"
        >
          <AlertCircle class="w-4 h-4 text-amber-500 shrink-0" />
          <span class="text-xs font-bold text-amber-700 dark:text-amber-400"
            >Sin paralelos asignados</span
          >
        </div>

        <Tabs v-else :value="curso.paralelos[0].id">
          <TabList>
            <Tab v-for="p in curso.paralelos" :key="p.id" :value="p.id">
              <div class="flex items-center gap-2">
                <span
                  class="w-5 h-5 rounded-lg flex items-center justify-center text-[10px] bg-gray-100 dark:bg-[#222]"
                >
                  {{ p.codigo }}
                </span>
                <span class="text-xs font-black">{{ p.nombre }}</span>
                <span
                  :class="[
                    'text-[9px] px-1.5 py-0.5 rounded-md font-black',
                    TURNO_COLOR[p.turno] ??
                      'bg-gray-100 dark:bg-[#222] text-gray-400',
                  ]"
                >
                  {{ TURNO_LABEL[p.turno] ?? p.turno }}
                </span>
              </div>
            </Tab>
          </TabList>

          <TabPanels>
            <TabPanel v-for="p in curso.paralelos" :key="p.id" :value="p.id">
              <div class="space-y-4 pt-2">
                <!-- Docente / Turno / Capacidad / Estado -->
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div
                    class="flex items-center gap-3 p-3 bg-gray-50 dark:bg-[#1a1a1a] rounded-xl border border-gray-100 dark:border-[#222]"
                  >
                    <User class="w-4 h-4 text-gray-400 shrink-0" />
                    <div class="min-w-0">
                      <p
                        class="text-[9px] font-black uppercase text-gray-400 mb-0.5"
                      >
                        Docente
                      </p>
                      <p
                        class="text-xs font-bold text-gray-900 dark:text-white truncate"
                      >
                        {{ p.docente?.nombre }} {{ p.docente?.apellido }}
                      </p>
                      <p
                        v-if="p.docente?.especialidad"
                        class="text-[10px] text-gray-400"
                      >
                        {{ p.docente.especialidad }}
                      </p>
                    </div>
                  </div>
                  <div
                    class="flex items-center gap-3 p-3 bg-gray-50 dark:bg-[#1a1a1a] rounded-xl border border-gray-100 dark:border-[#222]"
                  >
                    <Clock class="w-4 h-4 text-gray-400 shrink-0" />
                    <div class="min-w-0">
                      <p
                        class="text-[9px] font-black uppercase text-gray-400 mb-0.5"
                      >
                        Turno
                      </p>
                      <p
                        class="text-xs font-bold text-gray-900 dark:text-white"
                      >
                        {{ TURNO_LABEL[p.turno] ?? p.turno }}
                      </p>
                    </div>
                  </div>
                  <div
                    class="flex items-center gap-3 p-3 bg-gray-50 dark:bg-[#1a1a1a] rounded-xl border border-gray-100 dark:border-[#222]"
                  >
                    <Users class="w-4 h-4 text-gray-400 shrink-0" />
                    <div>
                      <p
                        class="text-[9px] font-black uppercase text-gray-400 mb-0.5"
                      >
                        Capacidad
                      </p>
                      <p
                        class="text-xs font-bold text-gray-900 dark:text-white"
                      >
                        {{ p.capacidadMaxima ?? "—" }} estudiantes
                      </p>
                    </div>
                  </div>
                  <div
                    class="flex items-center gap-3 p-3 bg-gray-50 dark:bg-[#1a1a1a] rounded-xl border border-gray-100 dark:border-[#222]"
                  >
                    <div
                      :class="[
                        'w-2 h-2 rounded-full shrink-0',
                        p.estado ? 'bg-green-500' : 'bg-gray-400',
                      ]"
                    />
                    <div>
                      <p
                        class="text-[9px] font-black uppercase text-gray-400 mb-0.5"
                      >
                        Estado
                      </p>
                      <p
                        class="text-xs font-bold"
                        :class="p.estado ? 'text-green-600' : 'text-gray-400'"
                      >
                        {{ p.estado ? "Activo" : "Inactivo" }}
                      </p>
                    </div>
                  </div>
                </div>

                <!-- Horarios -->
                <div>
                  <p
                    class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3"
                  >
                    Horarios ({{ p.horarios?.length ?? 0 }} bloques)
                  </p>

                  <div
                    v-if="!p.horarios?.length"
                    class="flex items-center gap-3 p-4 bg-amber-50 dark:bg-amber-900/10 rounded-xl border border-amber-200 dark:border-amber-800"
                  >
                    <AlertCircle class="w-4 h-4 text-amber-500 shrink-0" />
                    <span
                      class="text-xs font-bold text-amber-700 dark:text-amber-400"
                      >Sin horarios asignados en este paralelo</span
                    >
                  </div>

                  <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div
                      v-for="h in p.horarios"
                      :key="h.id"
                      class="flex items-center gap-3 p-3 bg-white dark:bg-[#0f0f0f] rounded-xl border border-gray-100 dark:border-[#222] hover:border-gray-300 dark:hover:border-[#444] transition-colors"
                    >
                      <div
                        class="w-9 h-9 rounded-lg bg-gray-100 dark:bg-[#222] flex items-center justify-center shrink-0"
                      >
                        <span
                          class="text-gray-900 dark:text-white font-black text-[10px]"
                          >{{ DIA_LABEL[h.diaSemana] }}</span
                        >
                      </div>
                      <div class="flex-1 min-w-0">
                        <p
                          class="text-sm font-black text-gray-900 dark:text-white"
                        >
                          {{ DIA_FULL[h.diaSemana] }}
                        </p>
                        <p class="text-[11px] text-gray-400 font-medium">
                          {{ h.horaInicio }} – {{ h.horaFin }}
                        </p>
                      </div>
                      <div class="text-right shrink-0">
                        <div class="flex items-center gap-1 justify-end">
                          <Building2 class="w-3 h-3 text-gray-400" />
                          <span
                            class="text-[10px] font-bold text-gray-600 dark:text-gray-300"
                            >{{ h.aula?.codigo ?? "—" }}</span
                          >
                        </div>
                        <p
                          class="text-[9px] text-gray-400 truncate max-w-[80px]"
                        >
                          {{ h.aula?.nombre }}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </TabPanel>
          </TabPanels>
        </Tabs>
      </div>
    </div>
  </Dialog>
</template>
