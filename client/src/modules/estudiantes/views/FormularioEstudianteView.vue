<script setup lang="ts">
import { ref, reactive, computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { estudianteService } from "@/modules/estudiantes/services/estudianteService";
import type { Estudiante } from "@/modules/estudiantes/types";
import Button from "primevue/button";
import InputText from "primevue/inputtext";
import InputMask from "primevue/inputmask";
import RadioButton from "primevue/radiobutton";
import Skeleton from "primevue/skeleton";
import { useToast } from "primevue/usetoast";
import { env } from "@/core/config/env";
import {
  ArrowLeft,
  Save,
  Loader2,
  User,
  Hash,
  Mail,
  Phone,
  MapPin,
  Camera,
} from "lucide-vue-next";

const route = useRoute();
const router = useRouter();
const toast = useToast();

const loading = ref(true);
const saving = ref(false);
const estudiante = ref<Estudiante | null>(null);
const imageFile = ref<File | null>(null);
const imagePreview = ref("");
const apiBase = computed(() => env.apiBaseUrl.replace(/\/api\/?$/, ""));

const form = reactive({
  apellido: "",
  segundoApellido: "",
  nombre: "",
  ci: "",
  correo: "",
  telefono: "",
  genero: "MASCULINO" as "MASCULINO" | "FEMENINO" | "OTRO",
  lugarNacimiento: "",
});

const currentImageUrl = computed<string | undefined>(() => {
  if (!estudiante.value?.imagen) return undefined;
  return `${apiBase.value}/${estudiante.value.imagen.replace(/\\/g, "/")}`;
});

const handleImageUpload = (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) return;
  if (file.size > 5 * 1024 * 1024) return;
  imageFile.value = file;
  const reader = new FileReader();
  reader.onload = (e) => {
    imagePreview.value = e.target?.result as string;
  };
  reader.readAsDataURL(file);
};

const loadEstudiante = async () => {
  const id = route.params.id as string;
  if (!id) {
    toast.add({
      severity: "error",
      summary: "Error",
      detail: "ID no válido",
      life: 3000,
    });
    router.push("/estudiantes");
    return;
  }
  loading.value = true;
  try {
    const response = await estudianteService.getById(id);
    if (response.success && response.data) {
      estudiante.value = response.data;
      const e = response.data;
      form.apellido = e.apellido || "";
      form.segundoApellido = e.segundoApellido || "";
      form.nombre = e.nombre || "";
      form.ci = e.ci || "";
      form.correo = e.correo || "";
      form.telefono = e.telefono || "";
      form.genero = e.genero || "MASCULINO";
      form.lugarNacimiento = e.lugarNacimiento || "";
    } else {
      toast.add({
        severity: "error",
        summary: "Error",
        detail: "Estudiante no encontrado",
        life: 3000,
      });
      router.push("/estudiantes");
    }
  } catch (e: any) {
    toast.add({
      severity: "error",
      summary: "Error",
      detail: e.response?.data?.message || "Error al cargar estudiante",
      life: 3000,
    });
    router.push("/estudiantes");
  } finally {
    loading.value = false;
  }
};

const handleSave = async () => {
  saving.value = true;
  try {
    const id = route.params.id as string;

    if (imageFile.value) {
      const formData = new FormData();
      formData.append("apellido", form.apellido.toUpperCase());
      formData.append("segundoApellido", form.segundoApellido.toUpperCase());
      formData.append("nombre", form.nombre.toUpperCase());
      formData.append("imagen", imageFile.value);
      if (form.ci) formData.append("ci", form.ci);
      if (form.correo) formData.append("correo", form.correo);
      formData.append("telefono", form.telefono);
      formData.append("genero", form.genero);
      if (form.lugarNacimiento)
        formData.append("lugarNacimiento", form.lugarNacimiento.toUpperCase());
      await estudianteService.updateWithFile(id, formData);
    } else {
      await estudianteService.update(id, {
        apellido: form.apellido.toUpperCase(),
        segundoApellido: form.segundoApellido.toUpperCase(),
        nombre: form.nombre.toUpperCase(),
        ci: form.ci || undefined,
        correo: form.correo || undefined,
        telefono: form.telefono || undefined,
        genero: form.genero,
        lugarNacimiento: form.lugarNacimiento?.toUpperCase() || undefined,
      });
    }
    toast.add({
      severity: "success",
      summary: "Éxito",
      detail: "Estudiante actualizado correctamente",
      life: 3000,
    });
    router.push(`/estudiantes/${id}`);
  } catch (e: any) {
    toast.add({
      severity: "error",
      summary: "Error",
      detail: e.response?.data?.message || "Error al actualizar estudiante",
      life: 3000,
    });
  } finally {
    saving.value = false;
  }
};

const cancel = () => {
  router.push(`/estudiantes/${route.params.id}`);
};

onMounted(loadEstudiante);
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
          Edición de Estudiante
        </h1>
        <p class="text-gray-500 dark:text-gray-400 font-medium mt-1">
          Modifique los datos del estudiante en el sistema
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
      v-if="loading"
      class="bg-white dark:bg-[#161616] rounded-3xl border border-gray-100 dark:border-white/5 p-8"
    >
      <div class="flex items-center gap-6 mb-8">
        <Skeleton shape="circle" size="4rem" class="!rounded-xl" />
        <div class="space-y-2 flex-1">
          <Skeleton width="200px" height="1.5rem" />
          <Skeleton width="140px" height="0.875rem" />
        </div>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div v-for="i in 6" :key="i">
          <Skeleton width="100%" height="3rem" />
        </div>
      </div>
    </div>

    <template v-else>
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
                Formulario de Edición
              </h2>
              <p
                class="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest"
              >
                Actualice la información del estudiante
              </p>
            </div>
          </div>
        </div>

        <div class="p-8">
          <div class="space-y-12">
            <div class="space-y-8">
              <div class="flex items-center gap-4">
                <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
                <h3
                  class="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.3em] px-4"
                >
                  Información Personal
                </h3>
                <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
              </div>

              <div class="flex justify-center mb-6">
                <div class="relative">
                  <div
                    v-if="imagePreview || currentImageUrl"
                    class="w-28 h-28 rounded-2xl border-2 border-gray-100 dark:border-white/10 shadow-lg overflow-hidden bg-white"
                  >
                    <img
                      :src="imagePreview || currentImageUrl"
                      alt="Foto"
                      class="w-full h-full object-cover"
                    />
                  </div>
                  <div
                    v-else
                    class="w-28 h-28 rounded-2xl border-2 border-gray-100 dark:border-white/10 bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-lg"
                  >
                    <User class="w-10 h-10 text-white/70" />
                  </div>
                  <label
                    class="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-gray-900 dark:bg-white border-2 border-white dark:border-[#161616] shadow flex items-center justify-center cursor-pointer hover:scale-110 transition-transform"
                  >
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      class="hidden"
                      @change="handleImageUpload"
                    />
                    <Camera class="w-3.5 h-3.5 text-white dark:text-gray-900" />
                  </label>
                </div>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
                <div class="flex flex-col gap-2.5">
                  <label
                    class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
                  >
                    Primer Apellido <span class="text-red-400">*</span>
                  </label>
                  <div class="relative group">
                    <User
                      class="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 z-10 group-focus-within:text-gray-900 dark:group-focus-within:text-white transition-colors"
                    />
                    <InputText
                      v-model="form.apellido"
                      class="!w-full !pl-11 !py-4 !rounded-2xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none shadow-inner focus:!ring-2 focus:!ring-gray-900/5"
                      placeholder="Ej: PÉREZ"
                    />
                  </div>
                </div>
                <div class="flex flex-col gap-2.5">
                  <label
                    class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
                  >
                    Segundo Apellido <span class="text-red-400">*</span>
                  </label>
                  <div class="relative group">
                    <User
                      class="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 z-10 group-focus-within:text-gray-900 dark:group-focus-within:text-white transition-colors"
                    />
                    <InputText
                      v-model="form.segundoApellido"
                      class="!w-full !pl-11 !py-4 !rounded-2xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none shadow-inner focus:!ring-2 focus:!ring-gray-900/5"
                      placeholder="Ej: GARCÍA"
                    />
                  </div>
                </div>
                <div class="md:col-span-2 flex flex-col gap-2.5">
                  <label
                    class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
                  >
                    Nombre <span class="text-red-400">*</span>
                  </label>
                  <div class="relative group">
                    <User
                      class="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 z-10 group-focus-within:text-gray-900 dark:group-focus-within:text-white transition-colors"
                    />
                    <InputText
                      v-model="form.nombre"
                      class="!w-full !pl-11 !py-4 !rounded-2xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none shadow-inner focus:!ring-2 focus:!ring-gray-900/5"
                      placeholder="Ej: JUAN CARLOS"
                    />
                  </div>
                </div>
                <div class="flex flex-col gap-2.5">
                  <label
                    class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
                  >
                    Cédula de Identidad
                  </label>
                  <div class="relative group">
                    <Hash
                      class="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 z-10 group-focus-within:text-gray-900 dark:group-focus-within:text-white transition-colors"
                    />
                    <InputText
                      v-model="form.ci"
                      class="!w-full !pl-11 !py-4 !rounded-2xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none shadow-inner focus:!ring-2 focus:!ring-gray-900/5"
                      placeholder="Ej: 1234567"
                    />
                  </div>
                </div>
                <div class="flex flex-col gap-2.5">
                  <label
                    class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
                    >Género</label
                  >
                  <div class="flex items-center gap-6 py-4">
                    <div
                      v-for="g in ['MASCULINO', 'FEMENINO', 'OTRO']"
                      :key="g"
                      class="flex items-center gap-2"
                    >
                      <RadioButton
                        v-model="form.genero"
                        :inputId="g"
                        :value="g"
                      />
                      <label
                        :for="g"
                        class="text-sm font-bold text-gray-600 dark:text-gray-400 cursor-pointer"
                        >{{ g.charAt(0) + g.slice(1).toLowerCase() }}</label
                      >
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="space-y-8">
              <div class="flex items-center gap-4">
                <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
                <h3
                  class="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.3em] px-4"
                >
                  Contacto
                </h3>
                <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
                <div class="flex flex-col gap-2.5">
                  <label
                    class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
                    >Correo Electrónico</label
                  >
                  <div class="relative group">
                    <Mail
                      class="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 z-10 group-focus-within:text-gray-900 dark:group-focus-within:text-white transition-colors"
                    />
                    <InputText
                      v-model="form.correo"
                      type="email"
                      class="!w-full !pl-11 !py-4 !rounded-2xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none shadow-inner focus:!ring-2 focus:!ring-gray-900/5"
                      placeholder="ejemplo@correo.com"
                    />
                  </div>
                </div>
                <div class="flex flex-col gap-2.5">
                  <label
                    class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
                  >
                    Teléfono <span class="text-red-400">*</span>
                  </label>
                  <div class="relative group">
                    <Phone
                      class="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 z-10 group-focus-within:text-gray-900 dark:group-focus-within:text-white transition-colors"
                    />
                    <InputMask
                      v-model="form.telefono"
                      mask="99999999"
                      class="!w-full !pl-11 !py-4 !rounded-2xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none shadow-inner focus:!ring-2 focus:!ring-gray-900/5"
                      placeholder="Ej: 71234567"
                    />
                  </div>
                </div>
                <div class="md:col-span-2 flex flex-col gap-2.5">
                  <label
                    class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
                    >Lugar de Nacimiento</label
                  >
                  <div class="relative group">
                    <MapPin
                      class="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 z-10 group-focus-within:text-gray-900 dark:group-focus-within:text-white transition-colors"
                    />
                    <InputText
                      v-model="form.lugarNacimiento"
                      class="!w-full !pl-11 !py-4 !rounded-2xl !bg-gray-50 dark:!bg-[#1a1a1a] !border-none shadow-inner focus:!ring-2 focus:!ring-gray-900/5"
                      placeholder="Ej: LA PAZ"
                    />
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
              @click="handleSave"
              :loading="saving"
              class="!bg-gray-900 dark:!bg-white !text-white dark:!text-gray-900 !border-none !font-black !text-xs !uppercase !tracking-widest !px-8 !py-4 !rounded-xl shadow-xl hover:shadow-2xl hover:!scale-105 transition-all active:scale-95 whitespace-nowrap shrink-0 min-w-max flex items-center justify-center gap-2"
            >
              <Save v-if="!saving" class="w-4 h-4" />
              <Loader2 v-else class="w-4 h-4 animate-spin" />
              <span>Guardar Cambios</span>
            </Button>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
