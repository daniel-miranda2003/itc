<script setup lang="ts">
import { Phone, User, Plus, Trash2 } from "lucide-vue-next";
import InputText from "primevue/inputtext";
import RadioButton from "primevue/radiobutton";
import Button from "primevue/button";
import type { ContactoForm } from "@/modules/matricula/types";

const props = defineProps<{
  contactos: ContactoForm[];
  fieldErrors: Record<string, string>;
  getError: (field: string) => string;
}>();

const emit = defineEmits<{
  "update:contacto": [index: number, field: keyof ContactoForm, value: string];
  "add-contacto": [];
  "remove-contacto": [index: number];
}>();

const RELACIONES = [
  { label: "Padre", value: "PADRE" },
  { label: "Madre", value: "MADRE" },
  { label: "Tutor", value: "TUTOR" },
];

const inputClass = (index: number, field: string) => [
  "w-full !pl-10 !py-3 !rounded-lg !text-sm !bg-white dark:!bg-[#1a1a1a] !border !border-gray-200 dark:!border-white/10 shadow-none dark:!text-white focus:!ring-2 focus:!ring-primary-500/20 focus:!border-primary-500 transition-all",
  props.getError(`contactos.${index}.${field}`)
    ? "!border-red-500 !ring-1 !ring-red-500/20"
    : "",
];
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center gap-3">
      <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
      <h3
        class="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.3em] px-4"
      >
        Contactos de Emergencia
      </h3>
      <div class="h-px flex-1 bg-gray-100 dark:bg-white/5"></div>
    </div>

    <p class="text-sm text-gray-500 dark:text-gray-400 font-medium">
      Agregue al menos un contacto de emergencia del estudiante.
    </p>

    <div class="space-y-4">
      <div
        v-for="(contacto, index) in contactos"
        :key="index"
        class="bg-gray-50 dark:bg-white/5 rounded-xl p-5 border border-gray-100 dark:border-white/5 space-y-4"
      >
        <div class="flex items-center justify-between">
          <h4
            class="text-sm font-black text-gray-700 dark:text-gray-300 uppercase tracking-wider"
          >
            Contacto #{{ index + 1 }}
          </h4>
          <Button
            v-if="contactos.length > 1"
            @click="emit('remove-contacto', index)"
            variant="text"
            class="!p-2 !rounded-lg !text-red-400 hover:!text-red-500 hover:!bg-red-50 dark:hover:!bg-red-900/20 transition-colors"
          >
            <Trash2 class="w-4 h-4" />
          </Button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
          <div class="flex flex-col gap-2">
            <label
              class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
            >
              Nombre Completo *
            </label>
            <div class="relative flex items-center group">
              <User
                class="absolute left-3 w-4 h-4 text-gray-400 z-10 transition-colors group-focus-within:text-gray-900 dark:group-focus-within:text-white"
              />
              <InputText
                :modelValue="contacto.nombreCompleto"
                @update:modelValue="
                  (v: any) =>
                    emit('update:contacto', index, 'nombreCompleto', v)
                "
                @blur="
                  () =>
                    emit(
                      'update:contacto',
                      index,
                      'nombreCompleto',
                      contacto.nombreCompleto,
                    )
                "
                placeholder="Nombre completo del contacto"
                :class="inputClass(index, 'nombreCompleto')"
              />
            </div>
            <div class="min-h-[18px]">
              <small
                v-if="getError(`contactos.${index}.nombreCompleto`)"
                class="text-red-500 text-[11px] font-semibold ml-1 flex items-center gap-1"
              >
                <span
                  class="inline-block w-1 h-1 rounded-full bg-red-500"
                ></span>
                {{ getError(`contactos.${index}.nombreCompleto`) }}
              </small>
            </div>
          </div>

          <div class="flex flex-col gap-2">
            <label
              class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
            >
              Relación *
            </label>
            <div class="flex items-center gap-5 py-2">
              <div
                v-for="rel in RELACIONES"
                :key="rel.value"
                class="flex items-center gap-2"
              >
                <RadioButton
                  :name="`relacion-${index}`"
                  :inputId="`rel-${index}-${rel.value}`"
                  :value="rel.value"
                  :modelValue="contacto.relacion"
                  @update:modelValue="
                    (v: any) => emit('update:contacto', index, 'relacion', v)
                  "
                />
                <label
                  :for="`rel-${index}-${rel.value}`"
                  class="text-sm font-bold text-gray-600 dark:text-gray-400 cursor-pointer select-none"
                >
                  {{ rel.label }}
                </label>
              </div>
            </div>
            <div class="min-h-[18px]">
              <small
                v-if="getError(`contactos.${index}.relacion`)"
                class="text-red-500 text-[11px] font-semibold ml-1 flex items-center gap-1"
              >
                <span
                  class="inline-block w-1 h-1 rounded-full bg-red-500"
                ></span>
                {{ getError(`contactos.${index}.relacion`) }}
              </small>
            </div>
          </div>

          <div class="flex flex-col gap-2">
            <label
              class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1"
            >
              Teléfono *
            </label>
            <div class="relative flex items-center group">
              <Phone
                class="absolute left-3 w-4 h-4 text-gray-400 z-10 transition-colors group-focus-within:text-gray-900 dark:group-focus-within:text-white"
              />
              <InputText
                :modelValue="contacto.telefono"
                @update:modelValue="
                  (v: any) =>
                    emit(
                      'update:contacto',
                      index,
                      'telefono',
                      v.replace(/\D/g, ''),
                    )
                "
                @blur="
                  () =>
                    emit(
                      'update:contacto',
                      index,
                      'telefono',
                      contacto.telefono,
                    )
                "
                placeholder="Ej: 77712345"
                :class="inputClass(index, 'telefono')"
              />
            </div>
            <div class="min-h-[18px]">
              <small
                v-if="getError(`contactos.${index}.telefono`)"
                class="text-red-500 text-[11px] font-semibold ml-1 flex items-center gap-1"
              >
                <span
                  class="inline-block w-1 h-1 rounded-full bg-red-500"
                ></span>
                {{ getError(`contactos.${index}.telefono`) }}
              </small>
            </div>
          </div>
        </div>
      </div>
    </div>

    <Button
      @click="emit('add-contacto')"
      variant="outlined"
      class="!w-full !py-4 !rounded-xl !border-2 !border-dashed !border-gray-200 dark:!border-white/10 !text-gray-500 dark:!text-gray-400 hover:!border-primary-500 hover:!text-primary-600 dark:hover:!text-primary-400 transition-all !font-bold !text-sm"
    >
      <Plus class="w-4 h-4 mr-2" />
      Agregar Contacto de Emergencia
    </Button>
  </div>
</template>
