<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import { ChevronRight, Home } from "lucide-vue-next";
import { CATALOGO_REPORTES } from "@/modules/reportes/types/reportes.types";

export interface BreadcrumbItem {
  label: string;
  route?: string;
}

const props = withDefaults(
  defineProps<{
    crumbs?: BreadcrumbItem[];
  }>(),
  {
    crumbs: undefined,
  },
);

const route = useRoute();

const routeNames: Record<string, string> = {
  inicio: "Inicio",
  usuarios: "Usuarios",
  roles: "Roles",
  permisos: "Permisos",
  docentes: "Docentes",
  estudiantes: "Estudiantes",
  "periodos-academicos": "Periodos Académicos",
  modalidades: "Modalidades",
  programas: "Programas",
  aulas: "Aulas",
  cursos: "Cursos",
  matricula: "Matrícula",
  asistencias: "Asistencias",
  calificaciones: "Calificaciones",
  "feriados-academicos": "Feriados Académicos",
  configuracion: "Configuración",
  perfil: "Perfil",
  sesiones: "Sesiones",
  auditoria: "Auditoría",
  reportes: "Reportes",
  backups: "Respaldos",
  predicciones: "Alertas Inteligentes",
};

const reporteTitulos: Record<string, string> = Object.fromEntries(
  CATALOGO_REPORTES.map((r) => [r.tipo, r.titulo]),
);

const routeActions: Record<string, Record<string, string>> = {
  usuarios: {
    nuevo: "Nuevo Usuario",
    editar: "Editar Usuario",
    registro: "Registrar Usuario",
  },
  roles: {
    nuevo: "Nuevo Rol",
    editar: "Editar Rol",
    registro: "Registrar Rol",
  },
  permisos: {
    nuevo: "Nuevo Permiso",
    editar: "Editar Permiso",
    registro: "Registrar Permiso",
  },
  docentes: {
    nuevo: "Nuevo Docente",
    editar: "Editar Docente",
    registro: "Registrar Docente",
  },
  estudiantes: {
    nuevo: "Nuevo Estudiante",
    editar: "Editar Estudiante",
    registro: "Registrar Estudiante",
  },
  "periodos-academicos": {
    nuevo: "Nuevo Período",
    editar: "Editar Período",
    registro: "Registrar Período",
  },
  modalidades: {
    nuevo: "Nueva Modalidad",
    editar: "Editar Modalidad",
    registro: "Registrar Modalidad",
  },
  programas: {
    nuevo: "Nuevo Programa",
    editar: "Editar Programa",
    registro: "Registrar Programa",
  },
  aulas: {
    nuevo: "Nueva Aula",
    editar: "Editar Aula",
    registro: "Registrar Aula",
  },
  cursos: {
    nuevo: "Nuevo Curso",
    editar: "Editar Curso",
    registro: "Registrar Curso",
  },
  "feriados-academicos": {
    nuevo: "Nuevo Feriado",
    editar: "Editar Feriado",
    registro: "Registrar Feriado",
  },
  matricula: {},
  asistencias: {},
  calificaciones: {},
  configuracion: { perfil: "Perfil" },
  perfil: {},
};

const detailLabels: Record<string, string> = {
  estudiantes: "Detalle Estudiante",
  usuarios: "Detalle Usuario",
  roles: "Detalle Rol",
  permisos: "Detalle Permiso",
  docentes: "Detalle Docente",
  cursos: "Detalle Curso",
  aulas: "Detalle Aula",
  programas: "Detalle Programa",
  "periodos-academicos": "Detalle Período",
  "feriados-academicos": "Detalle Feriado",
  modalidades: "Detalle Modalidad",
  matricula: "Detalle Matrícula",
};

const autoCrumbs = computed<BreadcrumbItem[]>(() => {
  const pathSegments = route.path.split("/").filter((p) => p);
  const crumbs: BreadcrumbItem[] = [];

  if (pathSegments.length === 0 || pathSegments[0] === "inicio") {
    crumbs.push({ label: "Inicio", route: "/inicio" });
  } else if (pathSegments[0] === "docente") {
    crumbs.push({ label: "Panel", route: "/docente/inicio" });
    if (pathSegments.length > 1) {
      const docenteRouteNames: Record<string, string> = {
        inicio: "Inicio",
        cursos: "Cursos",
        horario: "Horario",
        asistencias: "Asistencias",
        calificaciones: "Calificaciones",
        perfil: "Perfil",
      };
      const label = docenteRouteNames[pathSegments[1]];
      if (label) {
        crumbs.push(
          pathSegments.length > 2
            ? { label, route: `/docente/${pathSegments[1]}` }
            : { label },
        );
      }
      if (pathSegments[1] === "cursos" && pathSegments[2]) {
        crumbs.push({
          label: "Detalle de Paralelo",
          route: `/docente/cursos/${pathSegments[2]}`,
        });
      }
      if (pathSegments[3] === "estudiantes" && pathSegments[4]) {
        crumbs.push({ label: "Detalle de Estudiante" });
      }
    }
  } else {
    const firstSegment = pathSegments[0];
    crumbs.push({
      label: routeNames[firstSegment] || firstSegment,
      route: "/" + firstSegment,
    });

    if (pathSegments.length > 1) {
      const action = pathSegments[1];
      if (firstSegment === "reportes") {
        const titulo = reporteTitulos[action.toUpperCase().replace(/-/g, "_")];
        if (titulo) crumbs.push({ label: titulo });
      } else {
        const actions = routeActions[firstSegment] || {};
        if (actions[action]) {
          crumbs.push({ label: actions[action] });
        }
      }
    }

    if (
      route.name &&
      typeof route.name === "string" &&
      route.name.endsWith("-detalle")
    ) {
      if (detailLabels[firstSegment]) {
        crumbs.push({ label: detailLabels[firstSegment] });
      }
    }
  }

  return crumbs;
});

const items = computed(() => props.crumbs || autoCrumbs.value);
</script>

<template>
  <nav class="breadcrumb-card">
    <router-link to="/inicio" class="breadcrumb-home-link" title="Ir al inicio">
      <Home class="breadcrumb-home" />
    </router-link>
    <div class="breadcrumb-separator-dot" />
    <template v-for="(crumb, index) in items" :key="index">
      <router-link
        v-if="crumb.route && index < items.length - 1"
        :to="crumb.route"
        class="breadcrumb-link"
      >
        {{ crumb.label }}
      </router-link>
      <span v-else-if="index === items.length - 1" class="breadcrumb-current">
        {{ crumb.label }}
      </span>
      <span v-else class="breadcrumb-muted">
        {{ crumb.label }}
      </span>
      <ChevronRight
        v-if="index < items.length - 1"
        class="breadcrumb-chevron"
      />
    </template>
  </nav>
</template>

<style scoped>
.breadcrumb-card {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px 8px 14px;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
  transition: box-shadow 0.2s ease;
}

.dark .breadcrumb-card {
  background: #1a1a1a;
  border-color: #2a2a2a;
  box-shadow:
    0 1px 3px rgba(0, 0, 0, 0.2),
    0 1px 2px rgba(0, 0, 0, 0.1);
}

.breadcrumb-home-link {
  display: flex;
  align-items: center;
  color: #9ca3af;
  transition: color 0.15s ease;
}

.breadcrumb-home-link:hover {
  color: var(--p-primary-700, #4361ee);
}

.dark .breadcrumb-home-link:hover {
  color: var(--p-primary-400, #6c8cff);
}

.breadcrumb-home {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.dark .breadcrumb-home {
  color: #6b7280;
}

.breadcrumb-separator-dot {
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: #d1d5db;
  flex-shrink: 0;
}

.dark .breadcrumb-separator-dot {
  background: #4b5563;
}

.breadcrumb-link {
  font-size: 14px;
  font-weight: 600;
  color: #6b7280;
  text-decoration: none;
  padding: 3px 8px;
  border-radius: 7px;
  transition: all 0.15s ease;
}

.breadcrumb-link:hover {
  color: var(--p-primary-700, #4361ee);
  background: rgba(67, 97, 238, 0.06);
}

.dark .breadcrumb-link {
  color: #9ca3af;
}

.dark .breadcrumb-link:hover {
  color: var(--p-primary-400, #6c8cff);
  background: rgba(108, 140, 255, 0.08);
}

.breadcrumb-current {
  font-size: 14px;
  font-weight: 700;
  color: #374151;
  padding: 3px 10px;
  border-radius: 7px;
  background: #f3f4f6;
}

.breadcrumb-muted {
  font-size: 14px;
  font-weight: 600;
  color: #6b7280;
  padding: 3px 8px;
}

.dark .breadcrumb-muted {
  color: #9ca3af;
}

.dark .breadcrumb-current {
  color: #e5e7eb;
  background: #262626;
}

.breadcrumb-chevron {
  width: 16px;
  height: 16px;
  color: #d1d5db;
  flex-shrink: 0;
}

.dark .breadcrumb-chevron {
  color: #4b5563;
}
</style>
