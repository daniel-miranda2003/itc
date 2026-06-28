<script setup lang="ts">
import {
  Check,
  User,
  Phone,
  BookOpen,
  ClipboardCheck,
  ArrowLeft as ArrowLeftIcon,
} from "lucide-vue-next";
import { computed } from "vue";

const props = defineProps<{
  currentStep: number;
  completedSteps: number;
  existingStudent?: boolean;
  modoSeleccionado?: "nuevo" | "existente" | null;
}>();

const emit = defineEmits<{
  "step-click": [step: number];
  "go-back": [];
}>();

const steps = computed(() => {
  if (props.modoSeleccionado === "existente") {
    return [
      {
        number: 1,
        title: "Buscar Estudiante",
        description: "Búsqueda por CI",
        icon: User,
      },
      {
        number: 2,
        title: "Selección de Curso",
        description: "Selección de curso",
        icon: BookOpen,
      },
      {
        number: 3,
        title: "Resumen",
        description: "Confirmación final",
        icon: ClipboardCheck,
      },
    ];
  }
  return [
    {
      number: 1,
      title: "Datos Personales",
      description: "Información de identidad",
      icon: User,
    },
    {
      number: 2,
      title: "Contactos",
      description: "Contactos de emergencia",
      icon: Phone,
    },
    {
      number: 3,
      title: "Matrícula",
      description: "Selección de curso",
      icon: BookOpen,
    },
    {
      number: 4,
      title: "Resumen",
      description: "Confirmación final",
      icon: ClipboardCheck,
    },
  ];
});

const getStepState = (step: number) => {
  if (step < props.currentStep) return "completed";
  if (step === props.currentStep) return "active";
  return "inactive";
};

const canNavigate = (step: number) => {
  return step <= props.completedSteps + 1;
};
</script>

<template>
  <nav class="flex flex-col h-full">
    <div class="p-6 border-b border-gray-100 dark:border-white/5">
      <button
        @click="emit('go-back')"
        class="text-xs font-bold text-gray-400 dark:text-gray-500 hover:text-primary-600 dark:hover:text-primary-400 transition-colors flex items-center gap-1 mb-3"
      >
        <ArrowLeftIcon class="w-3.5 h-3.5" />
        Cambiar tipo de inscripción
      </button>
      <h2
        class="text-sm font-black text-gray-900 dark:text-white uppercase tracking-wider"
      >
        Proceso de Matrícula
      </h2>
      <p class="text-xs text-gray-400 dark:text-gray-500 mt-1 font-medium">
        Paso {{ currentStep }} de {{ steps.length }}
      </p>
    </div>

    <div class="flex-1 p-4 space-y-1 overflow-y-auto">
      <button
        v-for="step in steps"
        :key="step.number"
        @click="canNavigate(step.number) && emit('step-click', step.number)"
        :class="[
          'w-full flex items-center gap-4 p-4 rounded-xl transition-all duration-300 text-left group',
          getStepState(step.number) === 'active'
            ? 'bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800'
            : getStepState(step.number) === 'completed'
              ? 'hover:bg-gray-50 dark:hover:bg-white/5 cursor-pointer'
              : canNavigate(step.number)
                ? 'hover:bg-gray-50 dark:hover:bg-white/5 cursor-pointer'
                : 'opacity-50 cursor-not-allowed',
        ]"
      >
        <div
          :class="[
            'w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-all duration-300',
            getStepState(step.number) === 'active'
              ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/30'
              : getStepState(step.number) === 'completed'
                ? 'bg-green-500 text-white'
                : 'bg-gray-100 dark:bg-white/10 text-gray-400 dark:text-gray-500',
          ]"
        >
          <Check
            v-if="getStepState(step.number) === 'completed'"
            class="w-5 h-5"
          />
          <component v-else :is="step.icon" class="w-5 h-5" />
        </div>

        <div class="flex-1 min-w-0">
          <p
            :class="[
              'text-sm font-bold transition-colors',
              getStepState(step.number) === 'active'
                ? 'text-primary-700 dark:text-primary-400'
                : getStepState(step.number) === 'completed'
                  ? 'text-gray-700 dark:text-gray-300'
                  : 'text-gray-400 dark:text-gray-500',
            ]"
          >
            {{ step.title }}
          </p>
          <p
            :class="[
              'text-xs mt-0.5 transition-colors',
              getStepState(step.number) === 'active'
                ? 'text-primary-600/70 dark:text-primary-400/70'
                : 'text-gray-400 dark:text-gray-600',
            ]"
          >
            {{ step.description }}
          </p>
        </div>
      </button>
    </div>

    <div class="p-4 border-t border-gray-100 dark:border-white/5">
      <div
        class="w-full bg-gray-100 dark:bg-white/10 rounded-full h-2 overflow-hidden"
      >
        <div
          class="h-full bg-gradient-to-r from-primary-500 to-primary-600 rounded-full transition-all duration-500 ease-out"
          :style="{ width: `${(completedSteps / (steps.length - 1)) * 100}%` }"
        ></div>
      </div>
      <p
        class="text-xs text-gray-400 dark:text-gray-500 mt-2 text-center font-medium"
      >
        {{ completedSteps }}/{{ steps.length - 1 }} pasos completados
      </p>
    </div>
  </nav>
</template>
