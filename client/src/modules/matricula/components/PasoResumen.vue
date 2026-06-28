<script setup lang="ts">
import { computed } from "vue";
import {
  User,
  Phone,
  BookOpen,
  CreditCard,
  MapPin,
  Calendar,
  Clock,
} from "lucide-vue-next";
import type {
  EstudianteForm,
  ContactoForm,
  CursoSelect,
  ParaleloSelect,
  HorarioMatricula,
} from "@/modules/matricula/types";
import { DEPARTAMENTOS_BOLIVIA } from "@/modules/matricula/types";

const props = defineProps<{
  estudianteForm: EstudianteForm;
  contactos: ContactoForm[];
  selectedCurso: CursoSelect | undefined;
  selectedParalelo: ParaleloSelect | undefined;
  tipoPago: "CONTADO" | "MENSUAL";
  horarios: HorarioMatricula[];
  cursoCosto: number;
}>();

const generoLabels: Record<string, string> = {
  MASCULINO: "Masculino",
  FEMENINO: "Femenino",
  OTRO: "Otro",
};

const tipoPagoLabels: Record<string, string> = {
  CONTADO: "Contado",
  MENSUAL: "Mensual",
};

const diasLabels: Record<string, string> = {
  LUNES: "Lunes",
  MARTES: "Martes",
  MIERCOLES: "Miércoles",
  JUEVES: "Jueves",
  VIERNES: "Viernes",
  SABADO: "Sábado",
  DOMINGO: "Domingo",
};

const lugarNacimiento = computed(() => {
  if (props.estudianteForm.departamentoNacimiento === "Otro") {
    return props.estudianteForm.lugarNacimientoCustom || "No especificado";
  }
  if (props.estudianteForm.departamentoNacimiento) {
    const dept = DEPARTAMENTOS_BOLIVIA.find(
      (d) => d.value === props.estudianteForm.departamentoNacimiento,
    );
    return dept?.label || props.estudianteForm.departamentoNacimiento;
  }
  return "No especificado";
});

const formatDate = (date: Date | null) => {
  if (!date) return "No especificado";
  return date.toLocaleDateString("es-BO", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};
const hasContactos = computed(() => {
  return (
    props.contactos &&
    props.contactos.some((c) => c.nombreCompleto && c.telefono)
  );
});
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center gap-3">
      <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
      <h3
        class="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.3em] px-4"
      >
        Resumen de Matrícula
      </h3>
      <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div
        :class="hasContactos ? '' : 'lg:col-span-2'"
        class="bg-gray-50 dark:bg-white/5 rounded-xl p-5 border border-gray-100 dark:border-white/5 space-y-4"
      >
        <div class="flex items-center gap-3">
          <User class="w-5 h-5 text-primary-500" />
          <h4
            class="text-sm font-black text-gray-700 dark:text-gray-300 uppercase tracking-wider"
          >
            Datos Personales
          </h4>
        </div>
        <div
          v-if="estudianteForm.imagenPreview"
          class="flex justify-center mb-4"
        >
          <img
            :src="estudianteForm.imagenPreview"
            alt="Foto"
            class="w-24 h-24 rounded-xl object-cover shadow-lg border-2 border-white dark:border-gray-700"
          />
        </div>
        <div class="space-y-3">
          <div>
            <p
              class="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider"
            >
              Nombre Completo
            </p>
            <p class="text-sm font-bold text-gray-700 dark:text-gray-300">
              {{ estudianteForm.apellido }} {{ estudianteForm.segundoApellido }}
              {{ estudianteForm.nombre }}
            </p>
          </div>
          <div v-if="estudianteForm.ci">
            <p
              class="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider"
            >
              Cédula
            </p>
            <p class="text-sm font-bold text-gray-700 dark:text-gray-300">
              {{ estudianteForm.ci }}
            </p>
          </div>
          <div v-if="estudianteForm.correo">
            <p
              class="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider"
            >
              Correo
            </p>
            <p class="text-sm font-bold text-gray-700 dark:text-gray-300">
              {{ estudianteForm.correo }}
            </p>
          </div>
          <div>
            <p
              class="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider"
            >
              Teléfono
            </p>
            <p class="text-sm font-bold text-gray-700 dark:text-gray-300">
              {{ estudianteForm.telefono }}
            </p>
          </div>
          <div>
            <p
              class="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider"
            >
              Género
            </p>
            <p class="text-sm font-bold text-gray-700 dark:text-gray-300">
              {{ generoLabels[estudianteForm.genero] }}
            </p>
          </div>
          <div>
            <p
              class="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider"
            >
              Fecha de Nacimiento
            </p>
            <p class="text-sm font-bold text-gray-700 dark:text-gray-300">
              {{ formatDate(estudianteForm.fechaNacimientoDate) }}
            </p>
          </div>
          <div>
            <p
              class="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider"
            >
              Lugar de Nacimiento
            </p>
            <p
              class="text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center gap-2"
            >
              <MapPin class="w-3.5 h-3.5 text-gray-400" />
              {{ lugarNacimiento }}
            </p>
          </div>
        </div>
      </div>

      <div
        v-if="hasContactos"
        class="bg-gray-50 dark:bg-white/5 rounded-xl p-5 border border-gray-100 dark:border-white/5 space-y-4"
      >
        <div class="flex items-center gap-3">
          <Phone class="w-5 h-5 text-primary-500" />
          <h4
            class="text-sm font-black text-gray-700 dark:text-gray-300 uppercase tracking-wider"
          >
            Contactos de Emergencia
          </h4>
        </div>
        <div class="space-y-3">
          <div
            v-for="(contacto, index) in contactos"
            :key="index"
            class="p-3 bg-white dark:bg-[#1a1a1a] rounded-lg border border-gray-100 dark:border-white/5"
          >
            <p class="text-sm font-bold text-gray-700 dark:text-gray-300">
              {{ contacto.nombreCompleto }}
            </p>
            <p class="text-xs text-gray-400 dark:text-gray-500">
              {{ contacto.relacion }} - {{ contacto.telefono }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <div
      class="bg-gray-50 dark:bg-white/5 rounded-xl p-5 border border-gray-100 dark:border-white/5 space-y-4"
    >
      <div class="flex items-center gap-3">
        <BookOpen class="w-5 h-5 text-primary-500" />
        <h4
          class="text-sm font-black text-gray-700 dark:text-gray-300 uppercase tracking-wider"
        >
          Información Académica
        </h4>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <p
            class="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider"
          >
            Curso
          </p>
          <p class="text-sm font-bold text-gray-700 dark:text-gray-300">
            {{ selectedCurso?.nombre || "No seleccionado" }}
          </p>
        </div>
        <div v-if="selectedParalelo?.docente">
          <p
            class="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider"
          >
            Docente
          </p>
          <p class="text-sm font-bold text-gray-700 dark:text-gray-300">
            {{ selectedParalelo.docente.apellido }}
            {{ selectedParalelo.docente.nombre }}
          </p>
        </div>
      </div>

      <div v-if="horarios.length > 0">
        <p
          class="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-3"
        >
          Horarios de Asistencia
        </p>
        <div class="flex flex-wrap gap-2">
          <div
            v-for="horario in horarios"
            :key="horario.id"
            class="inline-flex items-center gap-2.5 bg-white dark:bg-[#1a1a1a] rounded-xl px-4 py-3 border border-gray-100 dark:border-white/10 shadow-sm"
          >
            <Calendar class="w-4 h-4 text-primary-500 shrink-0" />
            <span class="text-sm font-bold text-gray-700 dark:text-gray-300">
              {{ diasLabels[horario.diaSemana] || horario.diaSemana }}
            </span>
            <span class="text-gray-300 dark:text-gray-600">|</span>
            <Clock class="w-4 h-4 text-primary-500 shrink-0" />
            <span class="text-sm font-bold text-gray-700 dark:text-gray-300">
              {{ horario.horaInicio }} - {{ horario.horaFin }}
            </span>
            <span
              v-if="horario.aula"
              class="text-xs text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-white/5 rounded-lg px-2 py-0.5 font-medium"
            >
              {{ horario.aula.codigo || horario.aula.nombre }}
            </span>
          </div>
        </div>
        <p
          class="text-[11px] text-gray-400 dark:text-gray-500 mt-2 font-medium"
        >
          El estudiante debe asistir en los días y horarios indicados.
        </p>
      </div>
    </div>

    <div
      class="bg-gray-50 dark:bg-white/5 rounded-xl p-5 border border-gray-100 dark:border-white/5 space-y-4"
    >
      <div class="flex items-center gap-3">
        <CreditCard class="w-5 h-5 text-primary-500" />
        <h4
          class="text-sm font-black text-gray-700 dark:text-gray-300 uppercase tracking-wider"
        >
          Pago
        </h4>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <p
            class="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider"
          >
            Método de Pago
          </p>
          <p class="text-sm font-bold text-gray-700 dark:text-gray-300">
            {{ tipoPagoLabels[tipoPago] }}
          </p>
        </div>
        <div>
          <p
            class="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider"
          >
            Costo
          </p>
          <p class="text-2xl font-black text-primary-600 dark:text-primary-400">
            Bs. {{ cursoCosto.toFixed(2) }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
