<script setup lang="ts">
import InputText from "primevue/inputtext"
import Select from "primevue/select"
import Button from "primevue/button"
import DatePicker from "primevue/datepicker"
import type { FiltrosAuditoria } from "@/features/auditoria/types/auditoria.types"

const METODOS = [
  { label: "Todos", value: "" },
  { label: "GET", value: "GET" },
  { label: "POST", value: "POST" },
  { label: "PUT", value: "PUT" },
  { label: "DELETE", value: "DELETE" },
]

const modelo = defineModel<FiltrosAuditoria>({ required: true })

const emit = defineEmits<{
  buscar: []
  limpiar: []
}>()

function onBuscar() {
  emit("buscar")
}

function onLimpiar() {
  modelo.value = {}
  emit("limpiar")
}
</script>

<template>
  <div class="flex flex-wrap gap-3 items-center">
    <Select
      v-model="modelo.metodo"
      :options="METODOS"
      option-label="label"
      option-value="value"
      placeholder="Método"
      class="w-32"
      @change="onBuscar"
    />

    <InputText
      v-model="modelo.accion"
      placeholder="Acción..."
      class="w-48"
      @keyup.enter="onBuscar"
    />

    <InputText
      v-model="modelo.ruta"
      placeholder="Ruta..."
      class="w-48"
      @keyup.enter="onBuscar"
    />

    <DatePicker
      v-model="modelo.desde"
      placeholder="Desde"
      date-format="dd/mm/yy"
      class="w-40"
      @date-select="onBuscar"
    />

    <DatePicker
      v-model="modelo.hasta"
      placeholder="Hasta"
      date-format="dd/mm/yy"
      class="w-40"
      @date-select="onBuscar"
    />

    <Button
      icon="pi pi-search"
      severity="secondary"
      aria-label="Buscar"
      @click="onBuscar"
    />

    <Button
      icon="pi pi-filter-slash"
      severity="danger"
      variant="outlined"
      aria-label="Limpiar filtros"
      @click="onLimpiar"
    />
  </div>
</template>
