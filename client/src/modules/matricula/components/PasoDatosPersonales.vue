<script setup lang="ts">
import { ref, watch } from "vue";
import {
  User,
  Mail,
  Phone,
  Calendar,
  MapPin,
  Upload,
  X,
  Loader2,
  Globe,
  UserCheck,
  ArrowRight,
  BookOpen,
} from "lucide-vue-next";
import InputText from "primevue/inputtext";
import RadioButton from "primevue/radiobutton";
import DatePicker from "primevue/datepicker";
import Select from "primevue/select";
import Button from "primevue/button";
import type { Estudiante, EstudianteForm } from "@/modules/matricula/types";
import { DEPARTAMENTOS_BOLIVIA } from "@/modules/matricula/types";

const props = defineProps<{
  form: EstudianteForm;
  fieldErrors: Record<string, string>;
  getError: (field: string) => string;
  edadEstudiante: number | null;
  validateField: (field: string) => void;
  clearError: (field: string) => void;
  validateContactoField?: (index: number, field: string) => void;
  checkCiUnique?: () => void;
  checkingCi?: boolean;
  existingStudent?: Estudiante | null;
}>();

const emit = defineEmits<{
  "update:form": [value: EstudianteForm];
  "update:field": [field: string, value: any];
  "confirm-existing": [];
}>();

const fechaNacimientoVal = ref<Date | null>(props.form.fechaNacimientoDate);
const imagePreview = ref<string>(props.form.imagenPreview || "");
const isDragging = ref(false);
const ciTimeout = ref<ReturnType<typeof setTimeout> | null>(null);

watch(fechaNacimientoVal, (newVal) => {
  emit("update:field", "fechaNacimientoDate", newVal);
  props.validateField("estudiante.fechaNacimientoDate");
});

const updateField = (field: keyof EstudianteForm, value: any) => {
  emit("update:field", field, value);
};

const handleBlur = (field: string) => {
  props.validateField(`estudiante.${field}`);

  if (field === "ci") {
    if (ciTimeout.value) clearTimeout(ciTimeout.value);
    ciTimeout.value = setTimeout(() => {
      props.checkCiUnique?.();
    }, 500);
  }
};

const handleImageUpload = (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (file) {
    if (file.size > 5 * 1024 * 1024) {
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      imagePreview.value = e.target?.result as string;
      updateField("imagen", file);
      updateField("imagenPreview", e.target?.result as string);
    };
    reader.readAsDataURL(file);
  }
};

const handleDragOver = (e: Event) => {
  e.preventDefault();
  isDragging.value = true;
};

const handleDragLeave = () => {
  isDragging.value = false;
};

const handleDrop = (e: DragEvent) => {
  e.preventDefault();
  isDragging.value = false;
  const file = e.dataTransfer?.files[0];
  if (file && file.type.startsWith("image/") && file.size <= 5 * 1024 * 1024) {
    const reader = new FileReader();
    reader.onload = (ev) => {
      imagePreview.value = ev.target?.result as string;
      updateField("imagen", file);
      updateField("imagenPreview", ev.target?.result as string);
    };
    reader.readAsDataURL(file);
  }
};

const removeImage = () => {
  imagePreview.value = "";
  updateField("imagen", null);
  updateField("imagenPreview", "");
};

const inputClass = (field: string) => [
  "w-full !pl-10 !py-3 !rounded-lg !text-sm !bg-white dark:!bg-[#1a1a1a] !border !border-gray-200 dark:!border-white/10 shadow-none dark:!text-white focus:!ring-2 focus:!ring-primary-500/20 focus:!border-primary-500 transition-all",
  props.getError(`estudiante.${field}`)
    ? "!border-red-500 !ring-1 !ring-red-500/20"
    : "",
];

const showCustomDepartamento = props.form.departamentoNacimiento === "Otro";
</script>

<template>
  <div class="space-y-8">
    <div
      v-if="existingStudent"
      class="flex flex-col items-center text-center py-8 px-6 bg-primary-50/50 dark:bg-primary-900/10 rounded-2xl border border-primary-100 dark:border-primary-800/30"
    >
      <div
        class="w-20 h-20 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center mb-4 shadow-lg"
      >
        <UserCheck class="w-10 h-10 text-primary-600 dark:text-primary-400" />
      </div>
      <h3 class="text-lg font-black text-gray-900 dark:text-white mb-1">
        {{ existingStudent.nombre }} {{ existingStudent.apellido }}
        {{ existingStudent.segundoApellido }}
      </h3>
      <p class="text-sm text-gray-500 dark:text-gray-400 mb-1">
        {{ existingStudent.ci }}
      </p>
      <p class="text-xs text-gray-400 dark:text-gray-500 mb-6">
        {{ existingStudent.correo }} | {{ existingStudent.telefono }}
      </p>
      <div
        class="flex items-center gap-2 text-xs text-gray-400 dark:text-gray-500 mb-6 bg-white dark:bg-[#1a1a1a] px-4 py-2 rounded-lg border border-gray-100 dark:border-white/5"
      >
        <User class="w-3.5 h-3.5" />
        <span class="font-semibold"
          >Estudiante ya registrado en el sistema</span
        >
      </div>
      <Button
        @click="emit('confirm-existing')"
        class="!bg-primary-600 !text-white !border-none !font-black !text-xs !uppercase !tracking-widest !px-8 !py-4 !rounded-xl shadow-lg hover:!bg-primary-700 hover:shadow-xl hover:!scale-105 transition-all active:scale-95 flex items-center gap-2"
      >
        <BookOpen class="w-4 h-4" />
        Inscribir en nuevo curso
        <ArrowRight class="w-4 h-4" />
      </Button>
    </div>

    <template v-if="!existingStudent">
      <div class="flex items-center gap-3">
        <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
        <h3
          class="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.3em] px-4"
        >
          Información de Identidad
        </h3>
        <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
        <div class="flex flex-col gap-2">
          <label
            class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
          >
            Primer Apellido <span class="text-red-500">*</span>
          </label>
          <div class="relative flex items-center group">
            <User
              class="absolute left-3 w-4 h-4 text-gray-400 z-10 transition-colors group-focus-within:text-gray-900 dark:group-focus-within:text-white"
            />
            <InputText
              :modelValue="form.apellido"
              @update:modelValue="(v: any) => updateField('apellido', v)"
              @blur="() => handleBlur('apellido')"
              placeholder="Ej: Pérez"
              :class="inputClass('apellido')"
            />
          </div>
          <div class="min-h-[18px]">
            <small
              v-if="getError('estudiante.apellido')"
              class="text-red-500 text-[10px] font-black uppercase ml-1"
            >
              {{ getError("estudiante.apellido") }}
            </small>
          </div>
        </div>

        <div class="flex flex-col gap-2">
          <label
            class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
          >
            Segundo Apellido <span class="text-red-500">*</span>
          </label>
          <div class="relative flex items-center group">
            <User
              class="absolute left-3 w-4 h-4 text-gray-400 z-10 transition-colors group-focus-within:text-gray-900 dark:group-focus-within:text-white"
            />
            <InputText
              :modelValue="form.segundoApellido"
              @update:modelValue="(v: any) => updateField('segundoApellido', v)"
              @blur="() => handleBlur('segundoApellido')"
              placeholder="Ej: García"
              :class="inputClass('segundoApellido')"
            />
          </div>
          <div class="min-h-[18px]">
            <small
              v-if="getError('estudiante.segundoApellido')"
              class="text-red-500 text-[10px] font-black uppercase ml-1"
            >
              {{ getError("estudiante.segundoApellido") }}
            </small>
          </div>
        </div>

        <div class="flex flex-col gap-2">
          <label
            class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
          >
            Nombres <span class="text-red-500">*</span>
          </label>
          <div class="relative flex items-center group">
            <User
              class="absolute left-3 w-4 h-4 text-gray-400 z-10 transition-colors group-focus-within:text-gray-900 dark:group-focus-within:text-white"
            />
            <InputText
              :modelValue="form.nombre"
              @update:modelValue="(v: any) => updateField('nombre', v)"
              @blur="() => handleBlur('nombre')"
              placeholder="Ej: Juan Carlos"
              :class="inputClass('nombre')"
            />
          </div>
          <div class="min-h-[18px]">
            <small
              v-if="getError('estudiante.nombre')"
              class="text-red-500 text-[10px] font-black uppercase ml-1"
            >
              {{ getError("estudiante.nombre") }}
            </small>
          </div>
        </div>

        <div class="flex flex-col gap-2">
          <label
            class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
          >
            Cédula de Identidad <span class="text-red-500">*</span>
          </label>
          <div class="relative flex items-center group">
            <User
              class="absolute left-3 w-4 h-4 text-gray-400 z-10 transition-colors group-focus-within:text-gray-900 dark:group-focus-within:text-white"
            />
            <InputText
              :modelValue="form.ci"
              @update:modelValue="
                (v: any) => updateField('ci', v.replace(/[^\d]/g, ''))
              "
              @blur="() => handleBlur('ci')"
              placeholder="Ej: 1234567"
              :class="inputClass('ci')"
            />
            <Loader2
              v-if="checkingCi"
              class="absolute right-3 w-4 h-4 text-gray-400 animate-spin"
            />
          </div>
          <div class="min-h-[18px]">
            <small
              v-if="getError('estudiante.ci')"
              class="text-red-500 text-[10px] font-black uppercase ml-1"
            >
              {{ getError("estudiante.ci") }}
            </small>
          </div>
        </div>

        <div class="flex flex-col gap-2">
          <label
            class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
          >
            Correo Electrónico <span class="text-red-500">*</span>
          </label>
          <div class="relative flex items-center group">
            <Mail
              class="absolute left-3 w-4 h-4 text-gray-400 z-10 transition-colors group-focus-within:text-gray-900 dark:group-focus-within:text-white"
            />
            <InputText
              :modelValue="form.correo"
              @update:modelValue="(v: any) => updateField('correo', v)"
              @blur="() => handleBlur('correo')"
              placeholder="ejemplo@correo.com"
              type="email"
              :class="inputClass('correo')"
            />
          </div>
          <div class="min-h-[18px]">
            <small
              v-if="getError('estudiante.correo')"
              class="text-red-500 text-[10px] font-black uppercase ml-1"
            >
              {{ getError("estudiante.correo") }}
            </small>
          </div>
        </div>

        <div class="flex flex-col gap-2">
          <label
            class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
          >
            Teléfono <span class="text-red-500">*</span>
          </label>
          <div class="relative flex items-center group">
            <Phone
              class="absolute left-3 w-4 h-4 text-gray-400 z-10 transition-colors group-focus-within:text-gray-900 dark:group-focus-within:text-white"
            />
            <InputText
              :modelValue="form.telefono"
              @update:modelValue="
                (v: any) =>
                  updateField('telefono', v.replace(/\D/g, '').slice(0, 10))
              "
              @blur="() => handleBlur('telefono')"
              placeholder="Ej: 77712345"
              type="tel"
              inputmode="numeric"
              :class="inputClass('telefono')"
            />
          </div>
          <div class="min-h-[18px]">
            <small
              v-if="getError('estudiante.telefono')"
              class="text-red-500 text-[10px] font-black uppercase ml-1"
            >
              {{ getError("estudiante.telefono") }}
            </small>
          </div>
        </div>

        <div class="flex flex-col gap-2">
          <label
            class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
          >
            Fecha de Nacimiento <span class="text-red-500">*</span>
          </label>
          <div class="relative flex items-center group">
            <Calendar
              class="absolute left-3 w-4 h-4 text-gray-400 z-10 transition-colors group-focus-within:text-gray-900 dark:group-focus-within:text-white"
            />
            <DatePicker
              v-model="fechaNacimientoVal"
              placeholder="dd/mm/aaaa"
              dateFormat="dd/mm/yy"
              :maxDate="new Date()"
              :yearRange="'1940:' + new Date().getFullYear()"
              class="w-full"
              inputClass="w-full !pl-10 !py-3 !rounded-lg !text-sm !bg-white dark:!bg-[#1a1a1a] !border !border-gray-200 dark:!border-white/10 shadow-none dark:!text-white focus:!ring-2 focus:!ring-primary-500/20 focus:!border-primary-500 transition-all"
            />
          </div>
          <div class="min-h-[18px]">
            <small
              v-if="getError('estudiante.fechaNacimientoDate')"
              class="text-red-500 text-[10px] font-black uppercase ml-1"
            >
              {{ getError("estudiante.fechaNacimientoDate") }}
            </small>
            <small
              v-else-if="edadEstudiante !== null && edadEstudiante >= 1"
              class="text-gray-400 dark:text-gray-500 text-[11px] font-semibold ml-1"
            >
              Edad: {{ edadEstudiante }} años
            </small>
          </div>
        </div>

        <div class="flex flex-col gap-2">
          <label
            class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
          >
            Género <span class="text-red-500">*</span>
          </label>
          <div class="flex items-center gap-6 py-3">
            <div class="flex items-center gap-2">
              <RadioButton
                v-model="form.genero"
                inputId="genM"
                value="MASCULINO"
                @update:modelValue="
                  (v: any) => {
                    updateField('genero', v);
                    props.validateField('estudiante.genero');
                  }
                "
              />
              <label
                for="genM"
                class="text-sm font-bold text-gray-600 dark:text-gray-400"
                >Masculino</label
              >
            </div>
            <div class="flex items-center gap-2">
              <RadioButton
                v-model="form.genero"
                inputId="genF"
                value="FEMENINO"
                @update:modelValue="
                  (v: any) => {
                    updateField('genero', v);
                    props.validateField('estudiante.genero');
                  }
                "
              />
              <label
                for="genF"
                class="text-sm font-bold text-gray-600 dark:text-gray-400"
                >Femenino</label
              >
            </div>
            <div class="flex items-center gap-2">
              <RadioButton
                v-model="form.genero"
                inputId="genO"
                value="OTRO"
                @update:modelValue="
                  (v: any) => {
                    updateField('genero', v);
                    props.validateField('estudiante.genero');
                  }
                "
              />
              <label
                for="genO"
                class="text-sm font-bold text-gray-600 dark:text-gray-400"
                >Otro</label
              >
            </div>
          </div>
          <div class="min-h-[18px] -mt-3">
            <small
              v-if="getError('estudiante.genero')"
              class="text-red-500 text-[10px] font-black uppercase ml-1"
            >
              {{ getError("estudiante.genero") }}
            </small>
          </div>
        </div>
      </div>

      <div class="flex items-center gap-3">
        <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
        <h3
          class="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.3em] px-4"
        >
          Lugar de Nacimiento
        </h3>
        <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
        <div class="flex flex-col gap-2">
          <label
            class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
          >
            Departamento <span class="text-red-500">*</span>
          </label>
          <div class="relative">
            <MapPin
              class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 z-10 pointer-events-none"
            />
            <Select
              :modelValue="form.departamentoNacimiento"
              @update:modelValue="
                (v: any) => {
                  updateField('departamentoNacimiento', v);
                  if (v !== 'Otro') {
                    updateField('lugarNacimientoCustom', '');
                    clearError('estudiante.lugarNacimientoCustom');
                  }
                }
              "
              @blur="
                () => props.validateField('estudiante.departamentoNacimiento')
              "
              :options="DEPARTAMENTOS_BOLIVIA"
              optionLabel="label"
              optionValue="value"
              placeholder="Seleccione un departamento"
              class="w-full !pl-10"
              :class="inputClass('departamentoNacimiento')"
              panelClass="!rounded-xl"
            />
          </div>
          <div class="min-h-[18px]">
            <small
              v-if="getError('estudiante.departamentoNacimiento')"
              class="text-red-500 text-[10px] font-black uppercase ml-1"
            >
              {{ getError("estudiante.departamentoNacimiento") }}
            </small>
          </div>
        </div>

        <div v-if="showCustomDepartamento" class="flex flex-col gap-2">
          <label
            class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
          >
            País / Ciudad <span class="text-red-500">*</span>
          </label>
          <div class="relative flex items-center group">
            <Globe
              class="absolute left-3 w-4 h-4 text-gray-400 z-10 transition-colors group-focus-within:text-gray-900 dark:group-focus-within:text-white"
            />
            <InputText
              :modelValue="form.lugarNacimientoCustom"
              @update:modelValue="
                (v: any) => updateField('lugarNacimientoCustom', v)
              "
              @blur="
                () => props.validateField('estudiante.lugarNacimientoCustom')
              "
              placeholder="Ej: Buenos Aires, Argentina"
              class="w-full !pl-10 !py-3 !rounded-lg !text-sm !bg-white dark:!bg-[#1a1a1a] !border !border-gray-200 dark:!border-white/10 shadow-none dark:!text-white focus:!ring-2 focus:!ring-primary-500/20 focus:!border-primary-500 transition-all"
              :class="inputClass('lugarNacimientoCustom')"
            />
          </div>
          <div class="min-h-[18px]">
            <small
              v-if="getError('estudiante.lugarNacimientoCustom')"
              class="text-red-500 text-[10px] font-black uppercase ml-1"
            >
              {{ getError("estudiante.lugarNacimientoCustom") }}
            </small>
          </div>
        </div>
      </div>

      <div class="flex items-center gap-3">
        <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
        <h3
          class="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.3em] px-4"
        >
          Fotografía
        </h3>
        <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
      </div>

      <div
        @dragover="handleDragOver"
        @dragleave="handleDragLeave"
        @drop="handleDrop"
        :class="[
          'relative border-2 border-dashed rounded-xl p-8 text-center transition-all',
          isDragging
            ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/10'
            : 'border-gray-200 dark:border-white/10 hover:border-gray-300 dark:hover:border-white/20',
        ]"
      >
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          @change="handleImageUpload"
          class="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        <div v-if="!imagePreview" class="flex flex-col items-center gap-3">
          <Upload class="w-10 h-10 text-gray-300 dark:text-gray-600" />
          <p class="text-sm font-bold text-gray-500 dark:text-gray-400">
            Arrastra una imagen o haz clic para seleccionar
          </p>
          <p class="text-xs text-gray-400 dark:text-gray-500">
            PNG, JPG, WebP hasta 5MB
          </p>
        </div>
        <div v-else class="relative inline-block">
          <img
            :src="imagePreview"
            alt="Preview"
            class="w-32 h-32 rounded-xl object-cover shadow-lg"
          />
          <button
            @click.stop="removeImage"
            class="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors shadow-lg"
          >
            <X class="w-3 h-3" />
          </button>
        </div>
      </div>
    </template>
  </div>
</template>
