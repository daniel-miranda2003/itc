<script setup lang="ts">
import { IconUserPlus, IconEdit, IconTrash, IconLogin, IconLogout, IconFileText, IconEye } from "@tabler/icons-vue"
import Skeleton from "primevue/skeleton"
import Button from "primevue/button"
import Tag from "primevue/tag"
import { tiempoRelativo } from "@/shared/utils/fecha"
import type { EventoAuditoria } from "@/features/auditoria/types/auditoria.types"

defineProps<{
  eventos: EventoAuditoria[]
  cargando?: boolean
}>()

const emit = defineEmits<{
  verDetalle: [id: string]
}>()

function iconoParaMetodo(metodo: string) {
  const m = metodo.toUpperCase()
  if (m === "POST") return IconUserPlus
  if (m === "PUT") return IconEdit
  if (m === "DELETE") return IconTrash
  if (m === "GET") return IconEye
  return IconFileText
}

function colorParaMetodo(metodo: string) {
  const m = metodo.toUpperCase()
  if (m === "POST") return "success"
  if (m === "PUT") return "info"
  if (m === "DELETE") return "danger"
  if (m === "GET") return "secondary"
  return "contrast"
}

function severidadTag(metodo: string) {
  const m = metodo.toUpperCase()
  if (m === "POST") return "success"
  if (m === "PUT") return "info"
  if (m === "DELETE") return "danger"
  return "secondary"
}
</script>

<template>
  <div class="overflow-x-auto">
    <Skeleton v-if="cargando" class="h-48 w-full" />

    <table v-else-if="eventos.length > 0" class="w-full text-sm">
      <thead>
        <tr class="border-b border-[#e2e8f0] dark:border-[#222]">
          <th class="text-left py-3 px-3 text-[#615d59] dark:text-[#a39e98] font-medium">Método</th>
          <th class="text-left py-3 px-3 text-[#615d59] dark:text-[#a39e98] font-medium">Acción</th>
          <th class="text-left py-3 px-3 text-[#615d59] dark:text-[#a39e98] font-medium">Ruta</th>
          <th class="text-left py-3 px-3 text-[#615d59] dark:text-[#a39e98] font-medium">Usuario</th>
          <th class="text-left py-3 px-3 text-[#615d59] dark:text-[#a39e98] font-medium">IP</th>
          <th class="text-left py-3 px-3 text-[#615d59] dark:text-[#a39e98] font-medium">Fecha</th>
          <th class="text-center py-3 px-3 text-[#615d59] dark:text-[#a39e98] font-medium">Detalle</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="evento in eventos"
          :key="evento.id"
          class="border-b border-[#f1f5f9] dark:border-[#1c1c1c] hover:bg-[#f8fafc] dark:hover:bg-[#1c1c1c] transition-colors"
        >
          <td class="py-2.5 px-3">
            <Tag :value="evento.metodo" :severity="severidadTag(evento.metodo)" />
          </td>
          <td class="py-2.5 px-3 text-[#000000f2] dark:text-white">
            {{ evento.accion || "—" }}
          </td>
          <td class="py-2.5 px-3 text-[#615d59] dark:text-[#a39e98] font-mono text-xs max-w-[200px] truncate">
            {{ evento.ruta }}
          </td>
          <td class="py-2.5 px-3 text-[#000000f2] dark:text-white">
            {{ evento.usuario?.nombreUsuario || "Sistema" }}
          </td>
          <td class="py-2.5 px-3 text-[#615d59] dark:text-[#a39e98] font-mono text-xs">
            {{ evento.ip || "—" }}
          </td>
          <td class="py-2.5 px-3 text-[#615d59] dark:text-[#a39e98] text-xs whitespace-nowrap">
            {{ tiempoRelativo(evento.creadoEn) }}
          </td>
          <td class="py-2.5 px-3 text-center">
            <Button
              icon="pi pi-eye"
              severity="secondary"
              variant="text"
              size="small"
              @click="emit('verDetalle', evento.id)"
            />
          </td>
        </tr>
      </tbody>
    </table>

    <div v-else class="text-sm text-[#a39e98] text-center py-12">
      No se encontraron eventos de auditoría
    </div>
  </div>
</template>
