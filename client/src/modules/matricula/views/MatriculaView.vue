<script setup lang="ts">
import { computed } from "vue";
import { useRouter, onBeforeRouteLeave } from "vue-router";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  RotateCcw,
  AlertTriangle,
  UserPlus,
  UserSearch,
  GraduationCap,
} from "lucide-vue-next";
import Button from "primevue/button";
import Dialog from "primevue/dialog";
import StepperSidebar from "@/modules/matricula/components/StepperSidebar.vue";
import BuscarEstudiante from "@/modules/matricula/components/BuscarEstudiante.vue";
import PasoDatosPersonales from "@/modules/matricula/components/PasoDatosPersonales.vue";
import PasoContactos from "@/modules/matricula/components/PasoContactos.vue";
import PasoMatricula from "@/modules/matricula/components/PasoMatricula.vue";
import PasoResumen from "@/modules/matricula/components/PasoResumen.vue";
import { useMatricula } from "@/modules/matricula/composables/useMatricula";
import { usePermiso } from "@/shared/composables/usePermiso";
import PermisoBadge from "@/shared/components/PermisoBadge.vue";

const router = useRouter();
const { can } = usePermiso();

const {
  currentStep,
  totalSteps,
  modoSeleccionado,
  existingStudent,
  estudianteForm,
  contactos,
  matriculaForm,
  availableCursos,
  availableParalelos,
  loadingCursos,
  loadingParalelos,
  loading,
  checkingCi,
  fieldErrors,
  selectedCurso,
  selectedParalelo,
  cursoCosto,
  edadEstudiante,
  showCancelDialog,
  bypassGuard,
  addContacto,
  removeContacto,
  getError,
  clearError,
  validateField,
  validateContactoField,
  checkCiUnique,
  seleccionarModo,
  goBackToModeSelection,
  onStudentFound,
  nextStep,
  prevStep,
  goToStep,
  getCompletedSteps,
  submitMatricula,
  resetForm,
  submitted,
} = useMatricula();

const isDirty = () => {
  if (bypassGuard.value) return false;
  if (submitted.value) return false;

  if (modoSeleccionado.value === "existente") {
    return !!(matriculaForm.cursoId || matriculaForm.paraleloId);
  } else {
    if (currentStep.value >= 4) return false;
    if (
      estudianteForm.apellido ||
      estudianteForm.segundoApellido ||
      estudianteForm.nombre ||
      estudianteForm.ci ||
      estudianteForm.correo ||
      estudianteForm.telefono ||
      estudianteForm.fechaNacimientoDate ||
      estudianteForm.departamentoNacimiento ||
      estudianteForm.lugarNacimientoCustom ||
      estudianteForm.imagen
    )
      return true;
    if (contactos.some((c) => c.nombreCompleto || c.relacion || c.telefono))
      return true;
    if (matriculaForm.cursoId || matriculaForm.paraleloId) return true;
    return false;
  }
};

let pendingTarget: any = null;

onBeforeRouteLeave((to) => {
  if (bypassGuard.value) return true;
  if (!isDirty()) return true;
  pendingTarget = to;
  showCancelDialog.value = true;
  return false;
});

const proceedNavigation = () => {
  showCancelDialog.value = false;
  const target = pendingTarget;
  pendingTarget = null;
  if (target) {
    bypassGuard.value = true;
    router
      .replace(target.fullPath || target.path || target)
      .catch(() => {})
      .finally(() => {
        bypassGuard.value = false;
      });
  }
};

const cancelNavigation = () => {
  showCancelDialog.value = false;
  pendingTarget = null;
};

const updateEstudianteField = (field: string, value: any) => {
  (estudianteForm as any)[field] = value;
  if (fieldErrors.value[`estudiante.${field}`]) {
    clearError(`estudiante.${field}`);
  }
};

const updateContactoField = (index: number, field: string, value: string) => {
  contactos[index][field as keyof (typeof contactos)[0]] = value;
  const errKey = `contactos.${index}.${field}`;
  if (fieldErrors.value[errKey]) {
    clearError(errKey);
  }
  validateContactoField(index, field);
};

const updateMatriculaField = (field: string, value: any) => {
  (matriculaForm as any)[field] = value;
  if (fieldErrors.value[field]) {
    clearError(field);
  }
};

const horarios = computed(() => {
  return selectedParalelo.value?.horarios || [];
});

const handleConfirmarMatricula = async () => {
  await submitMatricula();
};

const handleNuevaMatricula = () => {
  resetForm();
};

const handleStudentFound = (estudiante: any) => {
  onStudentFound(estudiante);
};
</script>

<template>
  <template v-if="!modoSeleccionado">
    <div class="h-[calc(100vh-160px)] animate-in fade-in duration-500">
      <div
        class="bg-white dark:bg-[#161616] rounded-2xl border border-gray-100 dark:border-white/5 shadow-sm overflow-hidden h-full"
      >
        <div class="p-6 border-b border-gray-100 dark:border-white/5">
          <div class="flex items-center gap-4">
            <div
              class="w-10 h-10 rounded-xl bg-primary-600 flex items-center justify-center shadow-lg shrink-0"
            >
              <GraduationCap class="w-5 h-5 text-white" />
            </div>
            <div>
              <h2
                class="text-base font-black text-gray-900 dark:text-white uppercase tracking-wider leading-none mb-1"
              >
                Nueva Matrícula
              </h2>
              <p
                class="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest"
              >
                Seleccione el tipo de inscripción
              </p>
            </div>
          </div>
        </div>
        <div class="flex items-center justify-center h-[calc(100%-73px)] p-10">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-3xl">
            <button
              @click="seleccionarModo('nuevo')"
              class="group relative bg-white dark:bg-[#1a1a1a] rounded-2xl border-2 border-gray-100 dark:border-white/5 p-10 text-center hover:border-primary-500 dark:hover:border-primary-500 hover:shadow-2xl hover:shadow-primary-500/10 transition-all duration-300"
            >
              <div
                class="w-20 h-20 rounded-2xl bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center mx-auto mb-5 group-hover:bg-primary-100 dark:group-hover:bg-primary-900/30 transition-colors"
              >
                <UserPlus
                  class="w-10 h-10 text-primary-600 dark:text-primary-400"
                />
              </div>
              <h3
                class="text-lg font-black text-gray-900 dark:text-white uppercase tracking-wider mb-3"
              >
                Nuevo Estudiante
              </h3>
              <p
                class="text-sm text-gray-400 dark:text-gray-500 font-medium leading-relaxed"
              >
                Registrar un estudiante que aún no está en el sistema. Completa
                todos sus datos personales, contactos de emergencia y selecciona
                el curso al que desea inscribirse.
              </p>
            </button>
            <button
              @click="seleccionarModo('existente')"
              class="group relative bg-white dark:bg-[#1a1a1a] rounded-2xl border-2 border-gray-100 dark:border-white/5 p-10 text-center hover:border-primary-500 dark:hover:border-primary-500 hover:shadow-2xl hover:shadow-primary-500/10 transition-all duration-300"
            >
              <div
                class="w-20 h-20 rounded-2xl bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center mx-auto mb-5 group-hover:bg-primary-100 dark:group-hover:bg-primary-900/30 transition-colors"
              >
                <UserSearch
                  class="w-10 h-10 text-primary-600 dark:text-primary-400"
                />
              </div>
              <h3
                class="text-lg font-black text-gray-900 dark:text-white uppercase tracking-wider mb-3"
              >
                Estudiante Existente
              </h3>
              <p
                class="text-sm text-gray-400 dark:text-gray-500 font-medium leading-relaxed"
              >
                Busca por cédula de identidad a un estudiante ya registrado para
                inscribirlo directamente en un nuevo curso, sin volver a
                ingresar sus datos personales.
              </p>
            </button>
          </div>
        </div>
      </div>
    </div>
  </template>

  <template v-else>
    <div
      class="h-[calc(100vh-160px)] flex gap-6 animate-in fade-in duration-500"
    >
      <aside
        class="hidden lg:block w-72 xl:w-80 shrink-0 bg-white dark:bg-[#161616] rounded-2xl border border-gray-100 dark:border-white/5 shadow-sm overflow-hidden"
      >
        <StepperSidebar
          :currentStep="currentStep"
          :completedSteps="getCompletedSteps()"
          :modoSeleccionado="modoSeleccionado"
          @step-click="goToStep"
          @go-back="goBackToModeSelection"
        />
      </aside>

      <main class="flex-1 flex flex-col min-w-0">
        <div
          class="bg-white dark:bg-[#161616] rounded-2xl border border-gray-100 dark:border-white/5 shadow-sm flex-1 flex flex-col overflow-hidden"
        >
          <div
            class="p-4 border-b border-gray-100 dark:border-white/5 bg-gradient-to-r from-gray-50/50 to-white dark:from-[#1a1a1a] dark:to-[#161616]"
          >
            <div class="flex items-center gap-4">
              <div
                class="w-10 h-10 rounded-xl bg-primary-600 dark:bg-primary-500 flex items-center justify-center shadow-lg shrink-0"
              >
                <Check class="w-5 h-5 text-white" />
              </div>
              <div>
                <h2
                  class="text-lg font-black text-gray-900 dark:text-white uppercase tracking-wider leading-none mb-1"
                >
                  <template
                    v-if="currentStep === 1 && modoSeleccionado === 'existente'"
                    >Buscar Estudiante</template
                  >
                  <template
                    v-else-if="
                      currentStep === 1 && modoSeleccionado === 'nuevo'
                    "
                    >Datos Personales</template
                  >
                  <template
                    v-else-if="
                      currentStep === 2 && modoSeleccionado === 'existente'
                    "
                    >Selección de Curso</template
                  >
                  <template
                    v-else-if="
                      currentStep === 2 && modoSeleccionado === 'nuevo'
                    "
                    >Contactos de Emergencia</template
                  >
                  <template
                    v-else-if="
                      currentStep === 3 && modoSeleccionado === 'nuevo'
                    "
                    >Selección de Curso</template
                  >
                  <template v-else>Resumen y Confirmación</template>
                </h2>
                <p
                  class="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest"
                >
                  <template
                    v-if="currentStep === 1 && modoSeleccionado === 'existente'"
                    >Busque el estudiante por su cédula de identidad</template
                  >
                  <template
                    v-else-if="
                      currentStep === 1 && modoSeleccionado === 'nuevo'
                    "
                    >Ingrese la información de identidad del
                    estudiante</template
                  >
                  <template
                    v-else-if="
                      currentStep === 2 && modoSeleccionado === 'existente'
                    "
                    >Seleccione curso, paralelo y método de pago</template
                  >
                  <template
                    v-else-if="
                      currentStep === 2 && modoSeleccionado === 'nuevo'
                    "
                    >Agregue los contactos de emergencia</template
                  >
                  <template
                    v-else-if="
                      currentStep === 3 && modoSeleccionado === 'nuevo'
                    "
                    >Seleccione curso, paralelo y método de pago</template
                  >
                  <template v-else
                    >Revise los datos y confirme la matrícula</template
                  >
                </p>
              </div>
            </div>
          </div>

          <div class="flex-1 overflow-y-auto p-6 lg:p-8">
            <BuscarEstudiante
              v-if="currentStep === 1 && modoSeleccionado === 'existente'"
              @student-found="handleStudentFound"
            />
            <PasoDatosPersonales
              v-else-if="currentStep === 1 && modoSeleccionado === 'nuevo'"
              :form="estudianteForm"
              :fieldErrors="fieldErrors"
              :getError="getError"
              :edadEstudiante="edadEstudiante"
              :checkingCi="checkingCi"
              :validateField="validateField"
              :clearError="clearError"
              :checkCiUnique="checkCiUnique"
              @update:field="updateEstudianteField"
            />
            <PasoContactos
              v-else-if="currentStep === 2 && modoSeleccionado === 'nuevo'"
              :contactos="contactos"
              :fieldErrors="fieldErrors"
              :getError="getError"
              @update:contacto="updateContactoField"
              @add-contacto="addContacto"
              @remove-contacto="removeContacto"
            />
            <PasoMatricula
              v-else-if="
                (currentStep === 2 && modoSeleccionado === 'existente') ||
                (currentStep === 3 && modoSeleccionado === 'nuevo')
              "
              :cursos="availableCursos"
              :paralelos="availableParalelos"
              :matriculaForm="matriculaForm"
              :cursoCosto="cursoCosto"
              :loadingCursos="loadingCursos"
              :loadingParalelos="loadingParalelos"
              :fieldErrors="fieldErrors"
              :getError="getError"
              :existingStudent="existingStudent"
              @update:cursoId="(v: any) => updateMatriculaField('cursoId', v)"
              @update:paraleloId="
                (v: any) => updateMatriculaField('paraleloId', v)
              "
              @update:tipoPago="(v: any) => updateMatriculaField('tipoPago', v)"
            />
            <PasoResumen
              v-else-if="
                (currentStep === 4 && modoSeleccionado === 'nuevo') ||
                (currentStep === 3 && modoSeleccionado === 'existente')
              "
              :estudianteForm="estudianteForm"
              :contactos="contactos"
              :selectedCurso="selectedCurso"
              :selectedParalelo="selectedParalelo"
              :tipoPago="matriculaForm.tipoPago"
              :horarios="horarios"
              :cursoCosto="cursoCosto"
            />
          </div>

          <div
            class="border-t border-gray-100 dark:border-white/5 p-6 bg-gray-50/30 dark:bg-white/[0.02]"
          >
            <div class="flex items-center justify-between">
              <Button
                v-if="currentStep > 1"
                @click="prevStep"
                variant="text"
                class="!px-6 !py-3 !rounded-xl !text-gray-400 !font-black !text-xs !uppercase !tracking-widest hover:!text-gray-900 dark:hover:!text-white transition-colors flex items-center gap-2"
              >
                <ArrowLeft class="w-4 h-4" />
                Anterior
              </Button>
              <div v-else class="w-24"></div>

              <template v-if="currentStep < totalSteps - 1">
                <Button
                  @click="nextStep"
                  :disabled="
                    currentStep === 1 &&
                    modoSeleccionado === 'existente' &&
                    !existingStudent
                  "
                  class="!bg-primary-600 !text-white !border-none !font-black !text-xs !uppercase !tracking-widest !px-8 !py-4 !rounded-xl shadow-lg hover:!bg-primary-700 hover:shadow-xl hover:!scale-105 transition-all active:scale-95 flex items-center gap-2"
                >
                  {{
                    currentStep === 1 && modoSeleccionado === "existente"
                      ? "Inscribir en nuevo curso"
                      : "Siguiente"
                  }}
                  <ArrowRight class="w-4 h-4" />
                </Button>
              </template>

              <template v-else-if="currentStep === totalSteps - 1">
                <Button
                  @click="nextStep"
                  class="!bg-primary-600 !text-white !border-none !font-black !text-xs !uppercase !tracking-widest !px-8 !py-4 !rounded-xl shadow-lg hover:!bg-primary-700 hover:shadow-xl hover:!scale-105 transition-all active:scale-95 flex items-center gap-2"
                >
                  Ver Resumen
                  <ArrowRight class="w-4 h-4" />
                </Button>
              </template>

              <template v-else>
                <div class="flex items-center gap-4">
                  <Button
                    @click="handleNuevaMatricula"
                    variant="outlined"
                    class="!px-6 !py-3 !rounded-xl !border !border-gray-200 dark:!border-white/10 !text-gray-500 dark:!text-gray-400 hover:!border-primary-500 hover:!text-primary-600 dark:hover:!text-primary-400 transition-all !font-bold !text-xs !uppercase !tracking-widest flex items-center gap-2"
                  >
                    <RotateCcw class="w-4 h-4" />
                    Nueva Matrícula
                  </Button>
                  <Button
                    v-if="can('matriculas:crear')"
                    @click="handleConfirmarMatricula"
                    :loading="loading"
                    class="!bg-green-600 !text-white !border-none !font-black !text-xs !uppercase !tracking-widest !px-8 !py-4 !rounded-xl shadow-lg hover:!bg-green-700 hover:shadow-xl hover:!scale-105 transition-all active:scale-95 flex items-center gap-2"
                  >
                    <Check v-if="!loading" class="w-4 h-4" />
                    Confirmar Matrícula
                  </Button>
                  <PermisoBadge
                    v-else-if="can('matriculas:listar')"
                  />
                </div>
              </template>
            </div>
          </div>
        </div>
      </main>
    </div>
  </template>

  <Dialog
    v-model:visible="showCancelDialog"
    modal
    header="¿Cancelar matrícula?"
    :style="{ width: '28rem' }"
    :closable="false"
    class="!rounded-2xl"
  >
    <div class="flex flex-col items-center text-center gap-4 py-4">
      <div
        class="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center"
      >
        <AlertTriangle class="w-8 h-8 text-red-500" />
      </div>
      <div>
        <p class="text-sm font-bold text-gray-800 dark:text-white mb-1">
          ¿Estás seguro de que deseas cancelar?
        </p>
        <p class="text-xs text-gray-500 dark:text-gray-400">
          Perderás todo el progreso del formulario de matrícula. Esta acción no
          se puede deshacer.
        </p>
      </div>
    </div>
    <template #footer>
      <Button
        label="Continuar editando"
        variant="outlined"
        class="!px-4 !py-2 !rounded-xl !border !border-gray-200 dark:!border-white/10 !text-gray-600 dark:!text-gray-400 hover:!border-gray-300 dark:hover:!border-white/20 transition-all !font-bold !text-xs !uppercase !tracking-wider"
        @click="cancelNavigation"
      />
      <Button
        label="Sí, cancelar"
        class="!px-4 !py-2 !rounded-xl !bg-red-600 !text-white !border-none hover:!bg-red-700 transition-all !font-bold !text-xs !uppercase !tracking-wider"
        @click="proceedNavigation"
      />
    </template>
  </Dialog>
</template>
