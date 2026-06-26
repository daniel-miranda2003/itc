<script setup lang="ts">
import { computed } from "vue";
import type { Usuario } from "@/modules/usuarios/types";
import Dialog from "primevue/dialog";
import Button from "primevue/button";
import Tag from "primevue/tag";
import {
  X,
  Mail,
  Shield,
  Calendar,
  BadgeCheck,
  User,
  Clock,
} from "lucide-vue-next";

const props = defineProps<{
  usuario: Usuario | null;
  visible: boolean;
}>();

const emit = defineEmits<{
  (e: "update:visible", v: boolean): void;
  (e: "edit"): void;
}>();

const dialogVisible = computed({
  get: () => props.visible,
  set: (v) => emit("update:visible", v),
});
</script>

<template>
  <Dialog
    v-model:visible="dialogVisible"
    :modal="true"
    :draggable="false"
    :closable="false"
    class="!w-[95vw] !max-w-[560px] custom-dialog"
    :pt="{ header: { class: '!p-0 !border-0' }, content: { class: '!p-0' } }"
  >
    <template #header>
      <div
        class="flex items-center justify-between w-full px-6 pt-6 pb-4 border-b border-gray-100 dark:border-white/5"
      >
        <div class="flex items-center gap-4">
          <div
            class="w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xl shrink-0"
            :class="
              usuario?.estado
                ? 'bg-gradient-to-br from-cyan-400/20 to-blue-400/20 border border-cyan-300/40 dark:border-cyan-700/30 text-cyan-600 dark:text-cyan-400'
                : 'bg-gray-100 dark:bg-[#222] border border-gray-200 dark:border-[#333] text-gray-400'
            "
          >
            {{ (usuario?.nombreUsuario?.charAt(0) ?? "U").toUpperCase() }}
          </div>
          <div>
            <h2
              class="text-lg font-black text-gray-900 dark:text-white leading-none mb-1.5"
            >
              {{ usuario?.nombreUsuario || "Sin Nombre" }}
            </h2>
            <div class="flex items-center gap-2 flex-wrap">
              <Tag
                :value="usuario?.estado ? 'ACTIVO' : 'INACTIVO'"
                :severity="usuario?.estado ? 'success' : 'secondary'"
                class="!text-[9px] !font-black"
              />
              <span
                v-if="usuario?.rol?.nombre"
                class="text-xs text-gray-400 font-medium"
                >{{ usuario.rol.nombre }}</span
              >
            </div>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <Button
            @click="emit('edit')"
            label="Editar"
            size="small"
            class="!bg-gray-900 dark:!bg-white !text-white dark:!text-gray-900 !border-none !font-black !text-xs !px-4 !py-2 !rounded-xl"
          />
          <Button
            @click="dialogVisible = false"
            variant="text"
            rounded
            class="!text-gray-400 !p-2"
          >
            <X class="w-5 h-5" />
          </Button>
        </div>
      </div>
    </template>
    <div v-if="usuario" class="overflow-auto max-h-[65vh]">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 p-6">
        <div
          class="col-span-full flex items-start gap-3 p-4 bg-gray-50 dark:bg-[#1a1a1a] rounded-2xl border border-gray-100 dark:border-[#222]"
        >
          <div
            class="w-9 h-9 rounded-xl bg-primary-500/10 flex items-center justify-center shrink-0"
          >
            <Mail class="w-4 h-4 text-primary-500" />
          </div>
          <div>
            <p class="text-[10px] font-black uppercase text-gray-400 mb-0.5">
              Correo
            </p>
            <p
              class="text-sm font-bold text-gray-900 dark:text-white break-all"
            >
              {{ usuario.correo }}
            </p>
          </div>
        </div>
        <div
          class="col-span-full flex items-start gap-3 p-4 bg-gray-50 dark:bg-[#1a1a1a] rounded-2xl border border-gray-100 dark:border-[#222]"
        >
          <div
            class="w-9 h-9 rounded-xl bg-primary-500/10 flex items-center justify-center shrink-0"
          >
            <Shield class="w-4 h-4 text-primary-500" />
          </div>
          <div>
            <p class="text-[10px] font-black uppercase text-gray-400 mb-0.5">
              Rol asignado
            </p>
            <p class="text-sm font-bold text-gray-900 dark:text-white">
              {{ usuario.rol?.nombre || "Sin rol" }}
            </p>
          </div>
        </div>
        <div
          class="flex items-start gap-3 p-4 bg-gray-50 dark:bg-[#1a1a1a] rounded-2xl border border-gray-100 dark:border-[#222]"
        >
          <div
            class="w-9 h-9 rounded-xl bg-primary-500/10 flex items-center justify-center shrink-0"
          >
            <User class="w-4 h-4 text-primary-500" />
          </div>
          <div>
            <p class="text-[10px] font-black uppercase text-gray-400 mb-0.5">
              Nombre de usuario
            </p>
            <p class="text-sm font-bold text-gray-900 dark:text-white">
              {{ usuario.nombreUsuario || "—" }}
            </p>
          </div>
        </div>
        <div
          class="flex items-start gap-3 p-4 bg-gray-50 dark:bg-[#1a1a1a] rounded-2xl border border-gray-100 dark:border-[#222]"
        >
          <div
            class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            :class="usuario.estado ? 'bg-green-500/10' : 'bg-gray-500/10'"
          >
            <div
              :class="[
                'w-3 h-3 rounded-full',
                usuario.estado ? 'bg-green-500' : 'bg-gray-400',
              ]"
            />
          </div>
          <div>
            <p class="text-[10px] font-black uppercase text-gray-400 mb-0.5">
              Estado de acceso
            </p>
            <p
              class="text-sm font-bold"
              :class="
                usuario.estado
                  ? 'text-green-600 dark:text-green-400'
                  : 'text-gray-400'
              "
            >
              {{
                usuario.estado
                  ? "Con acceso al sistema"
                  : "Sin acceso al sistema"
              }}
            </p>
          </div>
        </div>
      </div>
      <div class="px-6 pb-4">
        <p
          class="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3"
        >
          Actividad
        </p>
        <div class="space-y-2">
          <div
            class="flex items-center justify-between p-3 bg-gray-50 dark:bg-[#1a1a1a] rounded-xl"
          >
            <div class="flex items-center gap-2">
              <Calendar class="w-3.5 h-3.5 text-gray-400" />
              <span class="text-xs font-bold text-gray-500 dark:text-gray-400"
                >Cuenta creada</span
              >
            </div>
            <span class="text-xs font-bold text-gray-700 dark:text-gray-200">{{
              usuario.creadoEn
            }}</span>
          </div>
          <div
            class="flex items-center justify-between p-3 bg-gray-50 dark:bg-[#1a1a1a] rounded-xl"
          >
            <div class="flex items-center gap-2">
              <Clock class="w-3.5 h-3.5 text-gray-400" />
              <span class="text-xs font-bold text-gray-500 dark:text-gray-400"
                >Último cambio</span
              >
            </div>
            <span class="text-xs font-bold text-gray-700 dark:text-gray-200">{{
              usuario.actualizadoEn
            }}</span>
          </div>
          <div
            class="flex items-center justify-between p-3 bg-gray-50 dark:bg-[#1a1a1a] rounded-xl"
          >
            <div class="flex items-center gap-2">
              <User class="w-3.5 h-3.5 text-gray-400" />
              <span class="text-xs font-bold text-gray-500 dark:text-gray-400"
                >Creado por</span
              >
            </div>
            <span class="text-xs font-bold text-gray-700 dark:text-gray-200">{{
              usuario.creadoPorUser?.nombreUsuario || "SISTEMA"
            }}</span>
          </div>
          <div
            class="flex items-center justify-between p-3 bg-gray-50 dark:bg-[#1a1a1a] rounded-xl"
          >
            <div class="flex items-center gap-2">
              <Shield class="w-3.5 h-3.5 text-gray-400" />
              <span class="text-xs font-bold text-gray-500 dark:text-gray-400"
                >Actualizado por</span
              >
            </div>
            <span class="text-xs font-bold text-gray-700 dark:text-gray-200">{{
              usuario.actualizadoPorUser?.nombreUsuario || "—"
            }}</span>
          </div>
        </div>
      </div>
      <div
        class="px-6 py-4 bg-gray-50/50 dark:bg-white/[0.02] border-t border-gray-100 dark:border-white/5"
      >
        <div class="flex items-center gap-2">
          <BadgeCheck class="w-3.5 h-3.5 text-gray-400" />
          <span class="text-[10px] font-black text-gray-400 uppercase"
            >ID del sistema</span
          >
          <span class="text-[10px] font-mono text-gray-400">{{
            usuario.id
          }}</span>
        </div>
      </div>
    </div>
  </Dialog>
</template>
