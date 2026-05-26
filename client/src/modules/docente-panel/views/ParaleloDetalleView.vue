<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useDocentePanel } from "@/modules/docente-panel/composables/useDocentePanel";
import Tag from "primevue/tag";
import Skeleton from "primevue/skeleton";
import Button from "primevue/button";
import Dialog from "primevue/dialog";
import type { EstudianteInfo } from "@/modules/docente-panel/types";
import {
  BookOpen,
  Users,
  Building2,
  Calendar,
  Clock,
  MapPin,
  ChevronLeft,
  Phone,
  Mail,
  DollarSign,
  FileText,
} from "lucide-vue-next";

const route = useRoute();
const router = useRouter();
const { detalleParalelo, loading, fetchEstudiantesDeParalelo } = useDocentePanel();
const paraleloId = route.params.id as string;
const selectedStudent = ref<EstudianteInfo | null>(null);
const showStudentDialog = ref(false);

const DIA_LABEL: Record<string, string> = {
  LUNES: "Lunes",
  MARTES: "Martes",
  MIERCOLES: "Miércoles",
  JUEVES: "Jueves",
  VIERNES: "Viernes",
  SABADO: "Sábado",
  DOMINGO: "Domingo",
};

const turnoLabel: Record<string, string> = {
  MANANA: "Mañana",
  TARDE: "Tarde",
  NOCHE: "Noche",
};

const turnoSeverity: Record<string, "info" | "warn" | "success"> = {
  MANANA: "info",
  TARDE: "warn",
  NOCHE: "success",
};

const formatHora = (hora: string) => {
  const [h, m] = hora.split(":");
  return `${h}:${m}`;
};

onMounted(() => {
  if (paraleloId) fetchEstudiantesDeParalelo(paraleloId);
});

const verEstudiante = (e: EstudianteInfo) => {
  selectedStudent.value = e;
  showStudentDialog.value = true;
};
</script>

<template>
  <div class="p-4 lg:p-6 max-w-full space-y-5">
    <!-- Loading -->
    <template v-if="loading">
      <Skeleton width="60%" height="2.5rem" />
      <Skeleton width="40%" height="1.25rem" />
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div class="lg:col-span-2 rounded-2xl border border-gray-200 dark:border-[#222] p-6">
          <Skeleton width="30%" height="1.5rem" class="mb-4" />
          <div v-for="i in 5" :key="i" class="flex items-center gap-4 mb-3">
            <Skeleton width="2.5rem" height="2.5rem" borderRadius="9999px" />
            <Skeleton width="70%" height="1rem" />
          </div>
        </div>
        <div class="rounded-2xl border border-gray-200 dark:border-[#222] p-6">
          <Skeleton width="50%" height="1.5rem" class="mb-4" />
          <Skeleton width="100%" height="3rem" class="mb-2" />
          <Skeleton width="100%" height="3rem" class="mb-2" />
        </div>
      </div>
    </template>

    <!-- Empty / Error -->
    <div v-else-if="!detalleParalelo" class="text-center py-20">
      <div class="w-20 h-20 rounded-full bg-gray-100 dark:bg-[#222] flex items-center justify-center mx-auto mb-4">
        <BookOpen class="w-10 h-10 text-gray-400" />
      </div>
      <h3 class="text-lg font-bold text-gray-900 dark:text-white">Paralelo no encontrado</h3>
      <p class="text-gray-500 dark:text-gray-400 mt-1">El paralelo solicitado no existe o no tienes acceso.</p>
      <Button label="Volver a Mis Cursos" icon="pi pi-arrow-left" @click="router.push('/docente-panel/cursos')" class="!mt-4 !bg-[var(--p-primary-700)] !text-white !border-none" />
    </div>

    <template v-else>
      <!-- Header Card with Breadcrumb -->
      <div class="rounded-2xl bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] p-6 lg:p-8">
        <div class="flex items-center gap-2 text-sm text-gray-400 dark:text-gray-500 mb-4 pb-4 border-b border-gray-100 dark:border-[#222]">
          <button
            @click="router.push('/docente-panel/inicio')"
            class="hover:text-[var(--p-primary-700)] dark:hover:text-[var(--p-primary-400)] transition-colors font-medium"
          >
            Docente Panel
          </button>
          <ChevronLeft class="w-3 h-3 rotate-180 shrink-0" />
          <button
            @click="router.push('/docente-panel/cursos')"
            class="hover:text-[var(--p-primary-700)] dark:hover:text-[var(--p-primary-400)] transition-colors font-medium"
          >
            Mis Cursos
          </button>
          <ChevronLeft class="w-3 h-3 rotate-180 shrink-0" />
          <span class="text-gray-900 dark:text-white font-semibold truncate">{{ detalleParalelo.paraleloNombre }}</span>
        </div>

        <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div class="flex items-start gap-5">
            <div class="w-14 h-14 rounded-xl bg-gradient-to-br from-primary-600 to-primary-700 flex items-center justify-center shadow-lg shrink-0">
              <BookOpen class="w-7 h-7 text-white" />
            </div>
            <div>
              <div class="flex items-center gap-3 flex-wrap">
                <h1 class="text-2xl lg:text-3xl font-black text-gray-900 dark:text-white">
                  {{ detalleParalelo.cursoNombre }}
                </h1>
                <Tag :value="turnoLabel[detalleParalelo.turno] || detalleParalelo.turno" :severity="turnoSeverity[detalleParalelo.turno] || 'info'" class="!rounded-full !text-[10px] !font-bold !uppercase !px-3" />
              </div>
              <p class="text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-2">
                <span class="font-mono font-semibold text-[var(--p-primary-700)] dark:text-[var(--p-primary-400)] bg-[var(--p-primary-50)] dark:bg-[var(--p-primary-900)]/20 px-2 py-0.5 rounded-md text-xs">{{ detalleParalelo.paraleloCodigo }}</span>
                <span>{{ detalleParalelo.paraleloNombre }}</span>
              </p>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <div class="flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-50 dark:bg-[#222]">
              <Users class="w-4 h-4 text-gray-400" />
              <span class="text-sm font-bold text-gray-900 dark:text-white">{{ detalleParalelo.estudiantesCount }}</span>
              <span class="text-xs text-gray-500">estudiantes</span>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-gray-100 dark:border-[#222]">
          <div class="flex items-center gap-3">
            <Building2 class="w-5 h-5 text-gray-400 shrink-0" />
            <div>
              <p class="text-xs text-gray-500 dark:text-gray-400">Programa</p>
              <p class="text-sm font-semibold text-gray-900 dark:text-white">{{ detalleParalelo.programaNombre || "—" }}</p>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <Calendar class="w-5 h-5 text-gray-400 shrink-0" />
            <div>
              <p class="text-xs text-gray-500 dark:text-gray-400">Gestión</p>
              <p class="text-sm font-semibold text-gray-900 dark:text-white">{{ detalleParalelo.periodoNombre || "—" }}</p>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <FileText class="w-5 h-5 text-gray-400 shrink-0" />
            <div>
              <p class="text-xs text-gray-500 dark:text-gray-400">Modalidad</p>
              <p class="text-sm font-semibold text-gray-900 dark:text-white">{{ detalleParalelo.modalidadNombre || "—" }}</p>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <DollarSign class="w-5 h-5 text-gray-400 shrink-0" />
            <div>
              <p class="text-xs text-gray-500 dark:text-gray-400">Costo</p>
              <p class="text-sm font-semibold text-gray-900 dark:text-white">Bs {{ detalleParalelo.cursoCosto || "0" }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Content Grid -->
      <div class="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <!-- Students Table -->
        <div class="xl:col-span-2 rounded-2xl bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] overflow-hidden">
          <div class="px-6 py-4 border-b border-gray-100 dark:border-[#222] flex items-center justify-between">
            <div class="flex items-center gap-2">
              <Users class="w-5 h-5 text-gray-400" />
              <h2 class="font-bold text-gray-900 dark:text-white">Estudiantes</h2>
              <span class="text-xs font-semibold text-gray-400 bg-gray-100 dark:bg-[#222] px-2 py-0.5 rounded-full">{{ detalleParalelo?.estudiantes?.length ?? 0 }}</span>
            </div>
          </div>
          <div v-if="(detalleParalelo?.estudiantes?.length ?? 0) === 0" class="text-center py-12">
            <Users class="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
            <p class="text-sm text-gray-500">Sin estudiantes matriculados</p>
          </div>
          <div v-else class="overflow-x-auto">
            <table class="w-full">
              <thead>
                <tr class="text-left text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider border-b border-gray-100 dark:border-[#222]">
                  <th class="px-6 py-3">Estudiante</th>
                  <th class="px-6 py-3 hidden md:table-cell">CI</th>
                  <th class="px-6 py-3 hidden lg:table-cell">Contacto</th>
                  <th class="px-6 py-3 hidden xl:table-cell">Matrícula</th>
                  <th class="px-6 py-3"></th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100 dark:divide-[#222]">
                <tr
                  v-for="e in detalleParalelo.estudiantes"
                  :key="e.id"
                  @click="verEstudiante(e)"
                  class="group cursor-pointer hover:bg-gray-50 dark:hover:bg-[#1e1e1e] transition-colors"
                >
                  <td class="px-6 py-3.5">
                    <div class="flex items-center gap-3">
                      <div class="w-9 h-9 rounded-full bg-[var(--p-primary-900)] dark:bg-white text-white dark:text-[var(--p-primary-900)] flex items-center justify-center font-bold text-xs shrink-0">
                        {{ (e.nombre?.charAt(0) || "").toUpperCase() }}{{ (e.apellido?.charAt(0) || "").toUpperCase() }}
                      </div>
                      <div>
                        <p class="text-sm font-semibold text-gray-900 dark:text-white group-hover:text-[var(--p-primary-700)] dark:group-hover:text-[var(--p-primary-400)] transition-colors">
                          {{ e.apellido }} {{ e.segundoApellido }}, {{ e.nombre }}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td class="px-6 py-3.5 hidden md:table-cell">
                    <span class="text-sm text-gray-500 dark:text-gray-400">{{ e.ci || "—" }}</span>
                  </td>
                  <td class="px-6 py-3.5 hidden lg:table-cell">
                    <div class="flex flex-col gap-0.5">
                      <span v-if="e.correo" class="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                        <Mail class="w-3 h-3 shrink-0" />{{ e.correo }}
                      </span>
                      <span v-if="e.telefono" class="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                        <Phone class="w-3 h-3 shrink-0" />{{ e.telefono }}
                      </span>
                      <span v-else class="text-xs text-gray-400">—</span>
                    </div>
                  </td>
                  <td class="px-6 py-3.5 hidden xl:table-cell">
                    <span class="text-xs text-gray-500 dark:text-gray-400">{{ new Date(e.fechaMatricula).toLocaleDateString("es") }}</span>
                  </td>
                  <td class="px-6 py-3.5 text-right">
                    <ChevronLeft class="w-4 h-4 text-gray-300 dark:text-gray-600 group-hover:text-[var(--p-primary-700)] dark:group-hover:text-[var(--p-primary-400)] rotate-180 inline-block transition-colors" />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Schedule Sidebar -->
        <div class="rounded-2xl bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#222] overflow-hidden">
          <div class="px-6 py-4 border-b border-gray-100 dark:border-[#222] flex items-center gap-2">
            <Clock class="w-5 h-5 text-gray-400" />
            <h2 class="font-bold text-gray-900 dark:text-white">Mi Horario</h2>
          </div>
          <div v-if="(detalleParalelo?.horarios?.length ?? 0) === 0" class="text-center py-12">
            <Clock class="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
            <p class="text-sm text-gray-500">Sin horarios asignados</p>
          </div>
          <div v-else class="p-4 space-y-3">
            <div
              v-for="h in detalleParalelo.horarios"
              :key="h.id"
              class="rounded-xl bg-gradient-to-br from-primary-600 to-primary-700 p-4 text-white"
            >
              <p class="font-bold text-sm">{{ DIA_LABEL[h.diaSemana] || h.diaSemana }}</p>
              <div class="flex items-center gap-1.5 mt-1.5 text-xs text-white/80">
                <Clock class="w-3.5 h-3.5 shrink-0" />
                <span>{{ formatHora(h.horaInicio) }} - {{ formatHora(h.horaFin) }}</span>
              </div>
              <div class="flex items-center gap-1.5 mt-1 text-xs text-white/70">
                <MapPin class="w-3.5 h-3.5 shrink-0" />
                <span>{{ h.aulaNombre }} ({{ h.aulaCodigo }})</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- Student Detail Dialog -->
    <Dialog
      v-model:visible="showStudentDialog"
      :header="selectedStudent ? `${selectedStudent.apellido} ${selectedStudent.segundoApellido || ''}, ${selectedStudent.nombre}` : 'Estudiante'"
      :modal="true"
      :dismissable-mask="true"
      class="!rounded-2xl !max-w-lg !w-full"
    >
      <div v-if="selectedStudent" class="space-y-5">
        <div class="flex items-center gap-4 pb-4 border-b border-gray-100 dark:border-[#222]">
          <div class="w-14 h-14 rounded-full bg-[var(--p-primary-900)] dark:bg-white text-white dark:text-[var(--p-primary-900)] flex items-center justify-center font-black text-lg shrink-0">
            {{ (selectedStudent.nombre?.charAt(0) || "").toUpperCase() }}{{ (selectedStudent.apellido?.charAt(0) || "").toUpperCase() }}
          </div>
          <div>
            <p class="font-bold text-gray-900 dark:text-white text-lg">
              {{ selectedStudent.nombre }} {{ selectedStudent.apellido }} {{ selectedStudent.segundoApellido }}
            </p>
            <p class="text-sm text-gray-500 dark:text-gray-400">{{ selectedStudent.ci ? `CI: ${selectedStudent.ci}` : "Sin CI registrado" }}</p>
          </div>
        </div>

        <div class="grid grid-cols-1 gap-4">
          <div v-if="selectedStudent.correo" class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-lg bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center">
              <Mail class="w-4 h-4 text-primary-600 dark:text-primary-400" />
            </div>
            <div>
              <p class="text-xs text-gray-500 dark:text-gray-400">Correo electrónico</p>
              <p class="text-sm font-semibold text-gray-900 dark:text-white">{{ selectedStudent.correo }}</p>
            </div>
          </div>
          <div v-if="selectedStudent.telefono" class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-lg bg-primary-100 dark:bg-primary-800/20 flex items-center justify-center">
              <Phone class="w-4 h-4 text-primary-700 dark:text-primary-300" />
            </div>
            <div>
              <p class="text-xs text-gray-500 dark:text-gray-400">Teléfono</p>
              <p class="text-sm font-semibold text-gray-900 dark:text-white">{{ selectedStudent.telefono }}</p>
            </div>
          </div>

          <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-lg bg-primary-200 dark:bg-primary-700/20 flex items-center justify-center">
              <Calendar class="w-4 h-4 text-primary-800 dark:text-primary-200" />
            </div>
            <div>
              <p class="text-xs text-gray-500 dark:text-gray-400">Fecha de matrícula</p>
              <p class="text-sm font-semibold text-gray-900 dark:text-white">{{ new Date(selectedStudent.fechaMatricula).toLocaleDateString("es") }}</p>
            </div>
          </div>
        </div>
      </div>
    </Dialog>
  </div>
</template>
