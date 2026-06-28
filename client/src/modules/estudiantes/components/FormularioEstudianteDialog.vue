<script setup lang="ts">
import { reactive, computed, watch } from "vue";
import type {
  Estudiante,
  UpdateEstudianteRequest,
} from "@/modules/estudiantes/types";
import Dialog from "primevue/dialog";
import Button from "primevue/button";
import InputText from "primevue/inputtext";
import InputMask from "primevue/inputmask";
import Select from "primevue/select";
import { X } from "lucide-vue-next";

const props = defineProps<{
  estudiante: Estudiante | null;
  visible: boolean;
  saving: boolean;
}>();

const emit = defineEmits<{
  (e: "update:visible", v: boolean): void;
  (e: "save", data: UpdateEstudianteRequest): void;
}>();

const dialogVisible = computed({
  get: () => props.visible,
  set: (v) => emit("update:visible", v),
});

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

watch(
  () => props.estudiante,
  (e) => {
    if (e) {
      form.apellido = e.apellido || "";
      form.segundoApellido = e.segundoApellido || "";
      form.nombre = e.nombre || "";
      form.ci = e.ci || "";
      form.correo = e.correo || "";
      form.telefono = e.telefono || "";
      form.genero = e.genero || "MASCULINO";
      form.lugarNacimiento = e.lugarNacimiento || "";
    }
  },
  { immediate: true },
);

const handleSave = () => {
  emit("save", {
    apellido: form.apellido.toUpperCase(),
    segundoApellido: form.segundoApellido.toUpperCase(),
    nombre: form.nombre.toUpperCase(),
    ci: form.ci || undefined,
    correo: form.correo || undefined,
    telefono: form.telefono,
    genero: form.genero,
    lugarNacimiento: form.lugarNacimiento.toUpperCase() || undefined,
  });
};
</script>

<template>
  <Dialog
    v-model:visible="dialogVisible"
    :modal="true"
    :draggable="false"
    :closable="false"
    class="!w-[95vw] !max-w-[520px] custom-dialog"
  >
    <template #header>
      <div
        class="flex items-center justify-between w-full px-6 pt-6 pb-4 border-b border-gray-100 dark:border-white/5"
      >
        <h2 class="text-lg font-black text-gray-900 dark:text-white">
          Editar Estudiante
        </h2>
        <Button
          @click="dialogVisible = false"
          variant="text"
          rounded
          class="!text-gray-400 hover:!text-gray-700 dark:hover:!text-gray-200 !p-2"
        >
          <X class="w-5 h-5" />
        </Button>
      </div>
    </template>
    <div class="p-6 space-y-5">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div class="flex flex-col gap-1.5">
          <label
            class="text-[10px] font-black uppercase tracking-widest text-gray-400"
            >Primer Apellido *</label
          >
          <InputText
            v-model="form.apellido"
            class="!rounded-xl !py-3 !px-4 !text-sm"
          />
        </div>
        <div class="flex flex-col gap-1.5">
          <label
            class="text-[10px] font-black uppercase tracking-widest text-gray-400"
            >Segundo Apellido *</label
          >
          <InputText
            v-model="form.segundoApellido"
            class="!rounded-xl !py-3 !px-4 !text-sm"
          />
        </div>
      </div>
      <div class="flex flex-col gap-1.5">
        <label
          class="text-[10px] font-black uppercase tracking-widest text-gray-400"
          >Nombre *</label
        >
        <InputText
          v-model="form.nombre"
          class="!rounded-xl !py-3 !px-4 !text-sm"
        />
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div class="flex flex-col gap-1.5">
          <label
            class="text-[10px] font-black uppercase tracking-widest text-gray-400"
            >Cédula</label
          >
          <InputText
            v-model="form.ci"
            class="!rounded-xl !py-3 !px-4 !text-sm"
          />
        </div>
        <div class="flex flex-col gap-1.5">
          <label
            class="text-[10px] font-black uppercase tracking-widest text-gray-400"
            >Género</label
          >
          <Select
            v-model="form.genero"
            :options="['MASCULINO', 'FEMENINO', 'OTRO']"
            class="!w-full"
            :pt="{
              root: { class: '!rounded-xl !py-2' },
            }"
          />
        </div>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div class="flex flex-col gap-1.5">
          <label
            class="text-[10px] font-black uppercase tracking-widest text-gray-400"
            >Correo</label
          >
          <InputText
            v-model="form.correo"
            class="!rounded-xl !py-3 !px-4 !text-sm"
            type="email"
          />
        </div>
        <div class="flex flex-col gap-1.5">
          <label
            class="text-[10px] font-black uppercase tracking-widest text-gray-400"
            >Teléfono *</label
          >
          <InputMask
            v-model="form.telefono"
            mask="99999999"
            class="!rounded-xl !py-3 !px-4 !text-sm"
          />
        </div>
      </div>
      <div class="flex flex-col gap-1.5">
        <label
          class="text-[10px] font-black uppercase tracking-widest text-gray-400"
          >Lugar de Nacimiento</label
        >
        <InputText
          v-model="form.lugarNacimiento"
          class="!rounded-xl !py-3 !px-4 !text-sm"
        />
      </div>
    </div>
    <template #footer>
      <div class="flex items-center justify-end gap-3 px-6 pb-6">
        <Button
          label="Cancelar"
          variant="text"
          @click="dialogVisible = false"
          class="!text-gray-400 !font-black !text-xs !uppercase !tracking-widest"
        />
        <Button
          label="Guardar Cambios"
          @click="handleSave"
          :loading="saving"
          class="!bg-gray-900 dark:!bg-white !text-white dark:!text-gray-900 !border-none !font-black !text-xs !px-6 !py-3 !rounded-xl !min-w-max"
        />
      </div>
    </template>
  </Dialog>
</template>
