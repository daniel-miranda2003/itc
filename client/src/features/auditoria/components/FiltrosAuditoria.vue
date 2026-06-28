<script setup lang="ts">
import InputText from "primevue/inputtext";
import Select from "primevue/select";
import DatePicker from "primevue/datepicker";
import { Filter, Braces, Globe, Calendar } from "lucide-vue-next";
import type { FiltrosAuditoria } from "@/features/auditoria/types/auditoria.types";

const METODOS = [
  { label: "Todos", value: "" },
  { label: "GET", value: "GET" },
  { label: "POST", value: "POST" },
  { label: "PUT", value: "PUT" },
  { label: "DELETE", value: "DELETE" },
];

const modelo = defineModel<FiltrosAuditoria>({ required: true });

const emit = defineEmits<{
  buscar: [];
}>();

function onChange() {
  emit("buscar");
}
</script>

<template>
  <div>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
      <div class="filter-field">
        <label class="filter-label">
          <Filter :size="12" class="shrink-0" />
          Método
        </label>
        <Select
          v-model="modelo.metodo"
          :options="METODOS"
          option-label="label"
          option-value="value"
          placeholder="Todos"
          @change="onChange"
          class="filter-select"
        />
      </div>
      <div class="filter-field">
        <label class="filter-label">
          <Braces :size="12" class="shrink-0" />
          Acción
        </label>
        <InputText
          v-model="modelo.accion"
          placeholder="ej: crear_usuario"
          @input="onChange"
          class="filter-input"
        />
      </div>
      <div class="filter-field">
        <label class="filter-label">
          <Globe :size="12" class="shrink-0" />
          Ruta
        </label>
        <InputText
          v-model="modelo.ruta"
          placeholder="ej: /api/usuarios"
          @input="onChange"
          class="filter-input"
        />
      </div>
      <div class="filter-field">
        <label class="filter-label">
          <Calendar :size="12" class="shrink-0" />
          Desde
        </label>
        <DatePicker
          v-model="(modelo as any).desde"
          placeholder="dd/mm/aaaa"
          date-format="dd/mm/yy"
          @date-select="onChange"
          class="filter-select"
        />
      </div>
      <div class="filter-field">
        <label class="filter-label">
          <Calendar :size="12" class="shrink-0" />
          Hasta
        </label>
        <DatePicker
          v-model="(modelo as any).hasta"
          placeholder="dd/mm/aaaa"
          date-format="dd/mm/yy"
          @date-select="onChange"
          class="filter-select"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.filter-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.filter-label {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 9px;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #9ca3af;
  padding-left: 2px;
}

.filter-select :deep(.p-select-label),
.filter-input {
  font-size: 13px;
  font-weight: 600;
  padding-block: 6px;
}

.filter-select :deep(.p-select-dropdown) {
  width: 2rem;
}
</style>
