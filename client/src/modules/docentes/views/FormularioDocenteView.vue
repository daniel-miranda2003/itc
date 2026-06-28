<script setup lang="ts">
import { ref, onMounted, computed, watch } from "vue";
import { useRouter, useRoute } from "vue-router";
import type { DocenteForm } from "@/modules/docentes/types";
import { docenteService } from "@/modules/docentes/services/docenteService";
import { useToast } from "primevue/usetoast";
import Button from "primevue/button";
import InputText from "primevue/inputtext";
import RadioButton from "primevue/radiobutton";
import DatePicker from "primevue/datepicker";
import {
  User,
  Mail,
  Phone,
  BookOpen,
  ArrowLeft,
  Save,
  Loader2,
  Calendar as CalendarIcon,
  MapPin,
} from "lucide-vue-next";
import type { ServerErrors } from "@/modules/docentes/types";
const router = useRouter();
const route = useRoute();
const toast = useToast();
const docenteId = computed(() => route.params.id as string);
const isEdit = computed(() => !!docenteId.value);

const docenteForm = ref<DocenteForm>({
  id: "",
  ci: "",
  nombre: "",
  apellido: "",
  segundoApellido: "",
  correo: "",
  telefono: "",
  genero: "MASCULINO",
  fechaNacimientoDate: null as Date | null,
  lugarNacimiento: "",
  especialidad: "",
  gradoAcademico: "LICENCIATURA",
  estado: true,
});

const submitted = ref(false);
const loading = ref(false);
const fetching = ref(false);
const serverErrors = ref<ServerErrors>({});
const fechaNacimientoVal = ref<Date | null>(null);

const ageError = computed(() => {
  if (!fechaNacimientoVal.value) return "";
  const today = new Date();
  const birthDate = new Date(fechaNacimientoVal.value);
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age < 18 ? "El docente debe ser mayor de 18 años" : "";
});

onMounted(async () => {
  if (isEdit.value) {
    fetching.value = true;
    try {
      const response = await docenteService.getById(docenteId.value);
      const docente = response.data;
      docenteForm.value = {
        id: docente.id,
        ci: docente.ci,
        nombre: docente.nombre,
        apellido: docente.apellido,
        segundoApellido: docente.segundoApellido || "",
        correo: docente.correo,
        telefono: docente.telefono,
        genero: docente.genero,
        fechaNacimientoDate: (docente.fechaNacimientoRaw
          ? new Date(docente.fechaNacimientoRaw)
          : null) as Date | null,
        lugarNacimiento: docente.lugarNacimiento || "",
        especialidad: docente.especialidad || "",
        gradoAcademico: docente.gradoAcademico || "LICENCIATURA",
        estado: docente.estado,
      };
      fechaNacimientoVal.value = docenteForm.value.fechaNacimientoDate;
    } catch (error) {
      toast.add({
        severity: "error",
        summary: "Error",
        detail: "No se pudo cargar la información del docente",
        life: 3000,
      });
      router.push("/docentes");
    } finally {
      fetching.value = false;
    }
  }
});

const saveDocente = async () => {
  submitted.value = true;
  serverErrors.value = {};
  const requiredFields = ["ci", "nombre", "apellido", "correo"];
  const hasErrors = requiredFields.some(
    (field) => !docenteForm.value[field as keyof DocenteForm],
  );

  if (hasErrors) {
    toast.add({
      severity: "warn",
      summary: "Validación",
      detail: "Complete todos los campos obligatorios",
      life: 3000,
    });
    return;
  }

  loading.value = true;

  try {
    const dataToSend = {
      ci: docenteForm.value.ci,
      nombre: docenteForm.value.nombre,
      apellido: docenteForm.value.apellido,
      segundoApellido: docenteForm.value.segundoApellido || undefined,
      correo: docenteForm.value.correo,
      telefono: docenteForm.value.telefono,
      genero: docenteForm.value.genero,
      fechaNacimiento: docenteForm.value.fechaNacimientoDate,
      lugarNacimiento: docenteForm.value.lugarNacimiento || undefined,
      especialidad: docenteForm.value.especialidad || undefined,
      gradoAcademico: docenteForm.value.gradoAcademico || undefined,
    };

    if (isEdit.value) {
      await docenteService.update(docenteId.value, {
        ...dataToSend,
        estado: docenteForm.value.estado,
      });
      toast.add({
        severity: "success",
        summary: "Éxito",
        detail: "Datos del docente actualizados correctamente",
        life: 3000,
      });
    } else {
      await docenteService.create(dataToSend);
      toast.add({
        severity: "success",
        summary: "Éxito",
        detail:
          "Docente registrado exitosamente. Las credenciales han sido enviadas al correo.",
        life: 10000,
      });
    }
    setTimeout(() => {
      router.push("/docentes");
    }, 2000);
  } catch (error: unknown) {
    const err = error as {
      response?: {
        data?: {
          errors?: { path: string; message: string }[];
          message?: string;
        };
      };
    };

    if (err.response?.data?.errors && Array.isArray(err.response.data.errors)) {
      serverErrors.value = err.response.data.errors.reduce(
        (acc: ServerErrors, curr) => {
          acc[curr.path] = curr.message;
          return acc;
        },
        {},
      );
    }

    toast.add({
      severity: "error",
      summary: "Error",
      detail:
        err.response?.data?.message ||
        `Error al ${isEdit.value ? "actualizar" : "registrar"} docente`,
      life: 3000,
    });
  } finally {
    loading.value = false;
  }
};

const cancel = () => {
  router.push("/docentes");
};

const getFieldError = (field: string) => {
  if (field === "fechaNacimiento" && ageError.value) {
    return ageError.value;
  }
  if (submitted.value && !docenteForm.value[field as keyof DocenteForm]) {
    if (field === "fechaNacimientoDate") return "Campo Requerido"; // Check the renamed property too
    if (
      field !== "segundoApellido" &&
      field !== "lugarNacimiento" &&
      field !== "especialidad"
    ) {
      return "Campo Requerido";
    }
  }
  return serverErrors.value[field] || "";
};

watch(fechaNacimientoVal, (newVal) => {
  docenteForm.value.fechaNacimientoDate = newVal;
});
</script>

<template>
  <div class="space-y-8 animate-in fade-in duration-700">
    <header
      class="flex flex-col md:flex-row md:items-center justify-between gap-6 overflow-visible"
    >
      <div class="min-w-0 flex-1">
        <h1
          class="text-3xl font-black text-gray-900 dark:text-white tracking-tight"
        >
          {{ isEdit ? "Edición de Docente" : "Registro de Docente" }}
        </h1>
        <p class="text-gray-500 dark:text-gray-400 font-medium mt-1">
          {{
            isEdit
              ? "Modifique los datos del docente en el sistema"
              : "Complete el formulario para registrar un nuevo docente en el sistema"
          }}
        </p>
      </div>
      <Button
        @click="cancel"
        variant="text"
        class="!p-3 !rounded-xl !text-gray-600 dark:!text-gray-400 hover:!bg-gray-100 dark:hover:!bg-[#222] whitespace-nowrap shrink-0 min-w-max flex items-center gap-2"
      >
        <ArrowLeft class="w-5 h-5" />
        <span class="font-bold">Volver</span>
      </Button>
    </header>
    <div
      class="bg-white dark:bg-[#161616] rounded-3xl border border-gray-100 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] overflow-hidden transition-all duration-500"
    >
      <div
        class="p-6 border-b border-gray-50 dark:border-white/5 bg-gradient-to-r from-gray-50/50 to-white dark:from-[#1a1a1a] dark:to-[#161616]"
      >
        <div class="flex items-center gap-4">
          <div
            class="w-12 h-12 rounded-2xl bg-gray-900 dark:bg-white flex items-center justify-center shadow-lg transform transition-transform hover:scale-105"
          >
            <User class="w-6 h-6 text-white dark:text-gray-900" />
          </div>
          <div>
            <h2
              class="text-lg font-black text-gray-900 dark:text-white uppercase tracking-wider leading-none mb-1"
            >
              {{ isEdit ? "Formulario de Edición" : "Formulario de Registro" }}
            </h2>
            <p
              class="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest"
            >
              {{
                isEdit
                  ? "Actualice la información del docente"
                  : "Ingrese los datos del nuevo docente"
              }}
            </p>
          </div>
        </div>
      </div>
      <div class="p-8">
        <div class="space-y-12">
          <div class="space-y-8">
            <div class="flex items-center gap-3">
              <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
              <h3
                class="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.3em] px-4"
              >
                Información Personal
              </h3>
              <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
              <div class="flex flex-col gap-2.5">
                <label
                  class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
                  >Cédula de Identidad
                  <span class="text-red-500">*</span></label
                >
                <div class="relative flex items-center group">
                  <User
                    class="absolute left-4 w-4 h-4 text-gray-400 z-10 transition-colors group-focus-within:text-gray-900 dark:group-focus-within:text-white"
                  />
                  <InputText
                    v-model="docenteForm.ci"
                    placeholder="Ej: 1234567"
                    :class="[
                      'w-full !pl-11 !py-4 !rounded-2xl !text-sm !bg-gray-50 dark:!bg-[#1a1a1a] !border-none shadow-inner dark:!text-white focus:!ring-2 focus:!ring-gray-900/5 transition-all',
                      getFieldError('ci') ? '!border-red-500 !border' : '',
                    ]"
                  />
                </div>
                <div class="min-h-[14px]">
                  <small
                    v-if="getFieldError('ci')"
                    class="text-red-500 text-[10px] font-black uppercase ml-1"
                    >{{ getFieldError("ci") }}</small
                  >
                </div>
              </div>
              <div class="flex flex-col gap-2.5">
                <label
                  class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
                  >Nombres <span class="text-red-500">*</span></label
                >
                <div class="relative flex items-center group">
                  <User
                    class="absolute left-4 w-4 h-4 text-gray-400 z-10 transition-colors group-focus-within:text-gray-900 dark:group-focus-within:text-white"
                  />
                  <InputText
                    v-model="docenteForm.nombre"
                    placeholder="Ej: Juan Carlos"
                    :class="[
                      'w-full !pl-11 !py-4 !rounded-2xl !text-sm !bg-gray-50 dark:!bg-[#1a1a1a] !border-none shadow-inner dark:!text-white focus:!ring-2 focus:!ring-gray-900/5 transition-all',
                      getFieldError('nombre') ? '!border-red-500 !border' : '',
                    ]"
                  />
                </div>
                <div class="min-h-[14px]">
                  <small
                    v-if="getFieldError('nombre')"
                    class="text-red-500 text-[10px] font-black uppercase ml-1"
                    >{{ getFieldError("nombre") }}</small
                  >
                </div>
              </div>
              <div class="flex flex-col gap-2.5">
                <label
                  class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
                  >Primer Apellido <span class="text-red-500">*</span></label
                >
                <div class="relative flex items-center group">
                  <User
                    class="absolute left-4 w-4 h-4 text-gray-400 z-10 transition-colors group-focus-within:text-gray-900 dark:group-focus-within:text-white"
                  />
                  <InputText
                    v-model="docenteForm.apellido"
                    placeholder="Ej: Pérez"
                    :class="[
                      'w-full !pl-11 !py-4 !rounded-2xl !text-sm !bg-gray-50 dark:!bg-[#1a1a1a] !border-none shadow-inner dark:!text-white focus:!ring-2 focus:!ring-gray-900/5 transition-all',
                      getFieldError('apellido')
                        ? '!border-red-500 !border'
                        : '',
                    ]"
                  />
                </div>
                <div class="min-h-[14px]">
                  <small
                    v-if="getFieldError('apellido')"
                    class="text-red-500 text-[10px] font-black uppercase ml-1"
                    >{{ getFieldError("apellido") }}</small
                  >
                </div>
              </div>
              <div class="flex flex-col gap-2.5">
                <label
                  class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
                  >Segundo Apellido</label
                >
                <div class="relative flex items-center group">
                  <User
                    class="absolute left-4 w-4 h-4 text-gray-400 z-10 transition-colors group-focus-within:text-gray-900 dark:group-focus-within:text-white"
                  />
                  <InputText
                    v-model="docenteForm.segundoApellido"
                    placeholder="Ej: García"
                    class="w-full !pl-11 !py-4 !rounded-2xl !text-sm !bg-gray-50 dark:!bg-[#1a1a1a] !border-none shadow-inner dark:!text-white focus:!ring-2 focus:!ring-gray-900/5 transition-all"
                  />
                </div>
                <div class="min-h-[14px]"></div>
              </div>
              <div class="flex flex-col gap-2.5">
                <label
                  class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
                  >Fecha de Nacimiento
                  <span class="text-red-500">*</span></label
                >
                <div class="relative flex items-center group">
                  <CalendarIcon
                    class="absolute left-4 w-4 h-4 text-gray-400 z-10 transition-colors group-focus-within:text-gray-900 dark:group-focus-within:text-white"
                  />
                  <DatePicker
                    v-model="fechaNacimientoVal"
                    placeholder="dd/mm/aaaa"
                    dateFormat="dd/mm/yy"
                    class="w-full"
                    inputClass="w-full !pl-11 !py-4 !rounded-2xl !text-sm !bg-gray-50 dark:!bg-[#1a1a1a] !border-none shadow-inner dark:!text-white focus:!ring-2 focus:!ring-gray-900/5 transition-all"
                  />
                </div>
                <div class="min-h-[14px]">
                  <small
                    v-if="getFieldError('fechaNacimiento')"
                    class="text-red-500 text-[10px] font-black uppercase ml-1"
                    >{{ getFieldError("fechaNacimiento") }}</small
                  >
                </div>
              </div>
              <div class="flex flex-col gap-2.5">
                <label
                  class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
                  >Lugar de Nacimiento</label
                >
                <div class="relative flex items-center group">
                  <MapPin
                    class="absolute left-4 w-4 h-4 text-gray-400 z-10 transition-colors group-focus-within:text-gray-900 dark:group-focus-within:text-white"
                  />
                  <InputText
                    v-model="docenteForm.lugarNacimiento"
                    placeholder="Ej: La Paz, Bolivia"
                    class="w-full !pl-11 !py-4 !rounded-2xl !text-sm !bg-gray-50 dark:!bg-[#1a1a1a] !border-none shadow-inner dark:!text-white focus:!ring-2 focus:!ring-gray-900/5 transition-all"
                  />
                </div>
                <div class="min-h-[14px]"></div>
              </div>
              <div class="flex flex-col gap-2.5">
                <label
                  class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
                  >Género <span class="text-red-500">*</span></label
                >
                <div class="flex items-center gap-6 py-4">
                  <div class="flex items-center gap-2">
                    <RadioButton
                      v-model="docenteForm.genero"
                      inputId="genM"
                      value="MASCULINO"
                    />
                    <label
                      for="genM"
                      class="text-sm font-bold text-gray-600 dark:text-gray-400"
                      >Masculino</label
                    >
                  </div>
                  <div class="flex items-center gap-2">
                    <RadioButton
                      v-model="docenteForm.genero"
                      inputId="genF"
                      value="FEMENINO"
                    />
                    <label
                      for="genF"
                      class="text-sm font-bold text-gray-600 dark:text-gray-400"
                      >Femenino</label
                    >
                  </div>
                  <div class="flex items-center gap-2">
                    <RadioButton
                      v-model="docenteForm.genero"
                      inputId="genO"
                      value="OTRO"
                    />
                    <label
                      for="genO"
                      class="text-sm font-bold text-gray-600 dark:text-gray-400"
                      >Otro</label
                    >
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="space-y-8">
            <div class="flex items-center gap-3">
              <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
              <h3
                class="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.3em] px-4"
              >
                Contacto y Academia
              </h3>
              <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
              <div class="flex flex-col gap-2.5">
                <label
                  class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
                  >Correo Institucional
                  <span class="text-red-500">*</span></label
                >
                <div class="relative flex items-center group">
                  <Mail
                    class="absolute left-4 w-4 h-4 text-gray-400 z-10 transition-colors group-focus-within:text-gray-900 dark:group-focus-within:text-white"
                  />
                  <InputText
                    v-model="docenteForm.correo"
                    placeholder="nombre@itc.edu.bo"
                    :class="[
                      'w-full !pl-11 !py-4 !rounded-2xl !text-sm !bg-gray-50 dark:!bg-[#1a1a1a] !border-none shadow-inner dark:!text-white focus:!ring-2 focus:!ring-gray-900/5 transition-all',
                      getFieldError('correo') ? '!border-red-500 !border' : '',
                    ]"
                  />
                </div>
                <div class="min-h-[14px]">
                  <small
                    v-if="getFieldError('correo')"
                    class="text-red-500 text-[10px] font-black uppercase ml-1"
                    >{{ getFieldError("correo") }}</small
                  >
                </div>
              </div>
              <div class="flex flex-col gap-2.5">
                <label
                  class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
                  >Teléfono <span class="text-red-500">*</span></label
                >
                <div class="relative flex items-center group">
                  <Phone
                    class="absolute left-4 w-4 h-4 text-gray-400 z-10 transition-colors group-focus-within:text-gray-900 dark:group-focus-within:text-white"
                  />
                  <InputText
                    v-model="docenteForm.telefono"
                    placeholder="Solo números"
                    @input="
                      docenteForm.telefono = docenteForm.telefono.replace(
                        /\D/g,
                        '',
                      )
                    "
                    :class="[
                      'w-full !pl-11 !py-4 !rounded-2xl !text-sm !bg-gray-50 dark:!bg-[#1a1a1a] !border-none shadow-inner dark:!text-white focus:!ring-2 focus:!ring-gray-900/5 transition-all',
                      getFieldError('telefono')
                        ? '!border-red-500 !border'
                        : '',
                    ]"
                  />
                </div>
                <div class="min-h-[14px]">
                  <small
                    v-if="getFieldError('telefono')"
                    class="text-red-500 text-[10px] font-black uppercase ml-1"
                    >{{ getFieldError("telefono") }}</small
                  >
                </div>
              </div>
              <div class="flex flex-col gap-2.5">
                <label
                  class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
                  >Especialidad</label
                >
                <div class="relative flex items-center group">
                  <BookOpen
                    class="absolute left-4 w-4 h-4 text-gray-400 z-10 transition-colors group-focus-within:text-gray-900 dark:group-focus-within:text-white"
                  />
                  <InputText
                    v-model="docenteForm.especialidad"
                    placeholder="Ej: Ingeniería de Sistemas"
                    class="w-full !pl-11 !py-4 !rounded-2xl !text-sm !bg-gray-50 dark:!bg-[#1a1a1a] !border-none shadow-inner dark:!text-white focus:!ring-2 focus:!ring-gray-900/5 transition-all"
                  />
                </div>
                <div class="min-h-[14px]"></div>
              </div>
              <div class="flex flex-col gap-2.5">
                <label
                  class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
                  >Grado Académico <span class="text-red-500">*</span></label
                >
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 py-2">
                  <div class="flex items-center gap-2">
                    <RadioButton
                      v-model="docenteForm.gradoAcademico"
                      inputId="gradL"
                      value="LICENCIATURA"
                    />
                    <label
                      for="gradL"
                      class="text-sm font-bold text-gray-600 dark:text-gray-400"
                      >Licenciatura</label
                    >
                  </div>
                  <div class="flex items-center gap-2">
                    <RadioButton
                      v-model="docenteForm.gradoAcademico"
                      inputId="gradM"
                      value="MAESTRÍA"
                    />
                    <label
                      for="gradM"
                      class="text-sm font-bold text-gray-600 dark:text-gray-400"
                      >Maestría</label
                    >
                  </div>
                  <div class="flex items-center gap-2">
                    <RadioButton
                      v-model="docenteForm.gradoAcademico"
                      inputId="gradD"
                      value="DOCTORADO"
                    />
                    <label
                      for="gradD"
                      class="text-sm font-bold text-gray-600 dark:text-gray-400"
                      >Doctorado</label
                    >
                  </div>
                  <div class="flex items-center gap-2">
                    <RadioButton
                      v-model="docenteForm.gradoAcademico"
                      inputId="gradO"
                      value="OTRO"
                    />
                    <label
                      for="gradO"
                      class="text-sm font-bold text-gray-600 dark:text-gray-400"
                      >Otro</label
                    >
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div
        class="border-t border-gray-100 dark:border-white/5 p-8 bg-gray-50/30 dark:bg-white/[0.02] overflow-visible"
      >
        <div class="flex items-center justify-end gap-4 overflow-visible">
          <Button
            @click="cancel"
            variant="text"
            class="!px-6 !py-3 !rounded-xl !text-gray-400 !font-black !text-xs !uppercase !tracking-widest hover:!text-gray-900 dark:hover:!text-white transition-colors whitespace-nowrap shrink-0 min-w-max flex items-center"
          >
            Cancelar
          </Button>
          <Button
            @click="saveDocente"
            :loading="loading"
            class="!bg-gray-900 dark:!bg-white !text-white dark:!text-gray-900 !border-none !font-black !text-xs !uppercase !tracking-widest !px-8 !py-4 !rounded-xl shadow-xl hover:shadow-2xl hover:!scale-105 transition-all active:scale-95 whitespace-nowrap shrink-0 min-w-max flex items-center justify-center gap-2"
          >
            <Save v-if="!loading" class="w-4 h-4" />
            <Loader2 v-else class="w-4 h-4 animate-spin" />
            <span>{{ isEdit ? "Guardar Cambios" : "Guardar Docente" }}</span>
          </Button>
        </div>
      </div>
    </div>
  </div>
</template>
