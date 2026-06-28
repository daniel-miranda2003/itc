<script setup lang="ts">
import { computed } from "vue";
import type { Rol } from "@/modules/roles/types";
import Dialog from "primevue/dialog";
import Button from "primevue/button";
import Tag from "primevue/tag";
import {
  X,
  Shield,
  Users,
  User,
  Calendar,
  BadgeCheck,
  Lock,
} from "lucide-vue-next";

const props = defineProps<{
  rol: Rol | null;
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

const permisosPorModulo = computed(() => {
  if (!props.rol?.permisos?.length) return {};
  return props.rol.permisos.reduce<Record<string, typeof props.rol.permisos>>(
    (acc, p) => {
      const mod = (p as any).modulo || "General";
      if (!acc[mod]) acc[mod] = [];
      acc[mod].push(p);
      return acc;
    },
    {},
  );
});
</script>

<template>
  <Dialog
    v-model:visible="dialogVisible"
    :modal="true"
    :draggable="false"
    :closable="false"
    class="!w-[95vw] !max-w-[640px] custom-dialog"
    :pt="{ header: { class: '!p-0 !border-0' }, content: { class: '!p-0' } }"
  >
    <template #header>
      <div
        class="flex items-center justify-between w-full px-6 pt-6 pb-4 border-b border-gray-100 dark:border-white/5"
      >
        <div class="flex items-center gap-4">
          <div
            class="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
            :class="
              rol?.estado
                ? 'bg-gradient-to-br from-indigo-400/20 to-blue-400/20 border border-indigo-300/40 dark:border-indigo-700/30 text-indigo-600 dark:text-indigo-400'
                : 'bg-gray-100 dark:bg-[#222] border border-gray-200 dark:border-[#333] text-gray-400'
            "
          >
            <Shield class="w-6 h-6" />
          </div>
          <div>
            <h2
              class="text-lg font-black text-gray-900 dark:text-white leading-none mb-1.5"
            >
              {{ rol?.nombre }}
            </h2>
            <div class="flex items-center gap-2">
              <Tag
                :value="rol?.estado ? 'ACTIVO' : 'INACTIVO'"
                :severity="rol?.estado ? 'success' : 'secondary'"
                class="!text-[9px] !font-black"
              />
              <span class="text-xs text-gray-400"
                >{{ rol?.permisos?.length ?? 0 }} permisos ·
                {{ rol?._count?.usuarios ?? 0 }} usuarios</span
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

    <div v-if="rol" class="overflow-auto max-h-[70vh]">
      <div
        class="grid grid-cols-2 border-b border-gray-100 dark:border-white/5"
      >
        <div
          class="flex flex-col items-center py-5 border-r border-gray-100 dark:border-white/5"
        >
          <div class="flex items-center gap-2 mb-1">
            <Lock class="w-4 h-4 text-primary-500" />
            <span class="text-2xl font-black text-gray-900 dark:text-white">{{
              rol.permisos?.length ?? 0
            }}</span>
          </div>
          <span
            class="text-[10px] font-black uppercase tracking-widest text-gray-400"
            >Permisos</span
          >
        </div>
        <div class="flex flex-col items-center py-5">
          <div class="flex items-center gap-2 mb-1">
            <Users class="w-4 h-4 text-primary-500" />
            <span class="text-2xl font-black text-gray-900 dark:text-white">{{
              rol._count?.usuarios ?? 0
            }}</span>
          </div>
          <span
            class="text-[10px] font-black uppercase tracking-widest text-gray-400"
            >Usuarios</span
          >
        </div>
      </div>

      <div
        v-if="!rol.permisos?.length"
        class="flex flex-col items-center justify-center py-10 px-6"
      >
        <div
          class="w-14 h-14 rounded-2xl bg-gray-100 dark:bg-[#222] flex items-center justify-center mb-3"
        >
          <Lock class="w-6 h-6 text-gray-400" />
        </div>
        <p class="text-sm font-bold text-gray-400 text-center">
          Este rol no tiene permisos asignados
        </p>
      </div>

      <div v-else class="p-6 space-y-4">
        <div
          v-for="(perms, modulo) in permisosPorModulo"
          :key="modulo"
          class="rounded-2xl border border-gray-100 dark:border-[#222] overflow-hidden"
        >
          <div
            class="px-4 py-2.5 bg-gray-50 dark:bg-[#1a1a1a] border-b border-gray-100 dark:border-[#222]"
          >
            <p
              class="text-[10px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-400"
            >
              {{ modulo }}
            </p>
          </div>
          <div class="divide-y divide-gray-50 dark:divide-[#222]">
            <div
              v-for="p in perms"
              :key="p.id"
              class="flex items-start gap-3 px-4 py-3"
            >
              <div
                class="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-2 shrink-0"
              />
              <div>
                <p class="text-xs font-bold text-gray-900 dark:text-white">
                  {{ p.nombre }}
                </p>
                <p
                  v-if="(p as any).descripcion"
                  class="text-[10px] text-gray-400 mt-0.5"
                >
                  {{ (p as any).descripcion }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        class="flex items-center gap-6 px-6 py-4 bg-gray-50/50 dark:bg-white/[0.02] border-t border-gray-100 dark:border-white/5"
      >
        <div class="flex items-center gap-2">
          <Calendar class="w-3.5 h-3.5 text-gray-400" />
          <span class="text-[10px] font-black text-gray-400 uppercase"
            >Creado</span
          >
          <span
            class="text-[11px] font-bold text-gray-600 dark:text-gray-300"
            >{{ rol.creadoEn }}</span
          >
        </div>
        <div class="flex items-center gap-2">
          <BadgeCheck class="w-3.5 h-3.5 text-gray-400" />
          <span class="text-[10px] font-black text-gray-400 uppercase"
            >Actualizado</span
          >
          <span
            class="text-[11px] font-bold text-gray-600 dark:text-gray-300"
            >{{ rol.actualizadoEn }}</span
          >
        </div>
        <div v-if="rol.creadoPorUser" class="flex items-center gap-2">
          <User class="w-3.5 h-3.5 text-gray-400" />
          <span class="text-[10px] font-black text-gray-400 uppercase"
            >Creado por</span
          >
          <span
            class="text-[11px] font-bold text-gray-600 dark:text-gray-300"
            >{{ rol.creadoPorUser?.nombreUsuario || "SISTEMA" }}</span
          >
        </div>
        <div v-if="rol.actualizadoPorUser" class="flex items-center gap-2">
          <Shield class="w-3.5 h-3.5 text-gray-400" />
          <span class="text-[10px] font-black text-gray-400 uppercase"
            >Actualizado por</span
          >
          <span
            class="text-[11px] font-bold text-gray-600 dark:text-gray-300"
            >{{ rol.actualizadoPorUser?.nombreUsuario || "—" }}</span
          >
        </div>
      </div>
    </div>
  </Dialog>
</template>
