## 3.3.3 ITERACIÓN 3: GESTIÓN DE ACTIVIDADES, CALIFICACIONES Y ASISTENCIAS EN EL PANEL DOCENTE

### 3.3.3.1 Etapa de planificación

**a) Historias de Usuario**

**Tabla 3.XX Historia de Usuario: Panel de inicio del docente**

| Historia de usuario: HU-12 | Panel de inicio del docente |
|---|---|
| Como | docente |
| Quiero | ver un dashboard con mis paralelos, horario y resumen de actividad |
| Para | tener una visión general de mi carga académica |
| **Criterios de Aceptación** | • Visualizar paralelos asignados<br>• Ver horario semanal<br>• Acceder a resumen de cada paralelo |
| **Iteración:** 3 | **Prioridad:** Alta | **Estimación:** 3 Puntos |

**Tabla 3.XX Historia de Usuario: Gestión de actividades académicas**

| Historia de usuario: HU-13 | Gestión de actividades académicas |
|---|---|
| Como | docente |
| Quiero | registrar, editar y eliminar actividades de evaluación (exámenes, prácticas, tareas, proyectos) |
| Para | organizar las evaluaciones de mis estudiantes |
| **Criterios de Aceptación** | • Registrar actividad con título, tipo, peso porcentual y fecha de entrega<br>• Editar actividades existentes<br>• Eliminar actividades<br>• Validar que el peso total no exceda 100% |
| **Iteración:** 3 | **Prioridad:** Alta | **Estimación:** 5 Puntos |

**Tabla 3.XX Historia de Usuario: Registro de calificaciones**

| Historia de usuario: HU-14 | Registro de calificaciones |
|---|---|
| Como | docente |
| Quiero | registrar y modificar calificaciones de los estudiantes por actividad |
| Para | llevar el control de notas de mi paralelo |
| **Criterios de Aceptación** | • Listar estudiantes con sus notas por actividad<br>• Registrar calificaciones en lote<br>• Agregar retroalimentación por estudiante<br>• Publicar/despublicar calificaciones |
| **Iteración:** 3 | **Prioridad:** Alta | **Estimación:** 5 Puntos |

**Tabla 3.XX Historia de Usuario: Registro de asistencias**

| Historia de usuario: HU-15 | Registro de asistencias |
|---|---|
| Como | docente |
| Quiero | registrar la asistencia diaria de mis estudiantes (presente, ausente, tarde, licencia) |
| Para | llevar el control de asistencia del paralelo |
| **Criterios de Aceptación** | • Seleccionar fecha y registrar estado por estudiante<br>• Validar que la fecha sea día de clase<br>• Guardar en lote todos los registros |
| **Iteración:** 3 | **Prioridad:** Alta | **Estimación:** 5 Puntos |

**Tabla 3.XX Historia de Usuario: Configuración de políticas de calificación**

| Historia de usuario: HU-16 | Configuración de políticas de calificación |
|---|---|
| Como | docente |
| Quiero | configurar el puntaje mínimo de aprobación y el porcentaje mínimo de asistencia |
| Para | definir los criterios de evaluación del curso |
| **Criterios de Aceptación** | • Configurar nota mínima de aprobación<br>• Configurar % mínimo de asistencia<br>• Visualizar políticas actuales |
| **Iteración:** 3 | **Prioridad:** Media | **Estimación:** 2 Puntos |

### 3.3.3.2 Etapa de diseño

**a) Diagrama de casos de uso**

```plantuml
@startuml
left to right direction
actor Docente as D

rectangle "Panel Docente" {
  usecase "Ver dashboard" as UC1
  usecase "Ver mis paralelos" as UC2
  usecase "Gestionar actividades" as UC3
  usecase "Registrar calificaciones" as UC4
  usecase "Publicar calificaciones" as UC5
  usecase "Registrar asistencias" as UC6
  usecase "Ver horario" as UC7
  usecase "Configurar políticas" as UC8
}

D --> UC1
D --> UC2
D --> UC3
UC3 --> UC4
UC4 --> UC5
D --> UC6
D --> UC7
D --> UC8
@enduml
```

**b) Diagramas de secuencia**

**Figura 3.XX Diagrama de secuencia: Registro de calificaciones en lote**

```plantuml
@startuml
actor Docente
participant "Frontend Vue" as Frontend
participant "API REST" as API
participant "CalificacionService" as Service
participant "Base de Datos" as DB

Docente -> Frontend: Ingresa calificaciones
Frontend -> API: POST /actividades/:id/calificaciones
API -> Service: guardarCalificaciones(actividadId, registros)
Service -> DB: upsertCalificacion (por cada estudiante)
DB --> Service: Confirmación
Service --> API: { success: true }
API --> Frontend: 200 OK
Frontend --> Docente: "Calificaciones guardadas"
@enduml
```

**Figura 3.XX Diagrama de secuencia: Registro de asistencia diaria**

```plantuml
@startuml
actor Docente
participant "Frontend Vue" as Frontend
participant "API REST" as API
participant "AsistenciaService" as Service
participant "Base de Datos" as DB

Docente -> Frontend: Selecciona fecha y paralelo
Frontend -> API: GET /paralelos/:id/dias-clase
API --> Frontend: Días de clase
Frontend -> API: GET /paralelos/:id/asistencias?fecha=X
API -> Service: listarAsistencias
Service -> DB: Busca asistencias existentes
DB --> Service: Registros o vacío
Service --> API: Lista de estudiantes
API --> Frontend: Estudiantes con estado
Docente -> Frontend: Marca asistencia (lote)
Frontend -> API: POST /paralelos/:id/asistencias
API -> Service: guardarAsistencias
Service -> DB: upsertAsistencia (por cada estudiante)
DB --> Service: Confirmación
API --> Frontend: 200 OK
@enduml
```

### 3.3.3.3 Etapa de desarrollo

**Figura 3.XX Panel de inicio del docente (dashboard)**

*Captura sugerida: Vista `DocenteInicioView.vue` mostrando los paralelos asignados, el horario semanal y las métricas resumen del docente.*

**Figura 3.XX Gestión de actividades académicas**

*Captura sugerida: Vista `ParaleloDetalleView.vue` con el listado de actividades (exámenes, prácticas, tareas) y los botones de crear/editar/eliminar.*

**Figura 3.XX Registro de calificaciones por actividad**

*Captura sugerida: Vista `CalificacionesView.vue` mostrando la tabla de estudiantes con sus notas, columna de retroalimentación y botón de publicar.*

**Figura 3.XX Registro de asistencias**

*Captura sugerida: Vista `AsistenciasView.vue` con el calendario de fechas y la tabla de estudiantes con los estados (presente, ausente, tarde, licencia).*

### 3.3.3.4 Etapa de pruebas

**Tabla 3.XX Resultados generales de las pruebas**

| Métrica | Resultado |
|---|---|
| Total de pruebas ejecutadas | 305 |
| Pruebas exitosas | 305 |
| Pruebas fallidas | 0 |
| Porcentaje de éxito | 100% |

**Figura 3.XX Ejecución de pruebas unitarias del servidor (Jest)**

*Captura sugerida: Terminal mostrando `21 test suites, 235 tests passed`.*

**Figura 3.XX Ejecución de pruebas unitarias del cliente (Vitest)**

*Captura sugerida: Terminal mostrando `7 test files, 70 tests passed`.*

Los tests unitarios para esta iteración cubren:
- **Servidor (Jest):** DTOs y servicios de docente-panel (actividades, calificaciones, asistencias), validaciones Zod, lógica de negocio con base de datos simulada.
- **Cliente (Vitest):** Servicios HTTP y stores Pinia para los módulos de cursos, estudiantes, docentes, matrícula y autenticación.

**Endpoints principales del Panel Docente**

| Método | Ruta | Descripción |
|---|---|---|
| GET | /docente-panel/mis-paralelos | Lista paralelos del docente autenticado |
| GET | /docente-panel/dashboard | Dashboard con métricas del docente |
| GET | /docente-panel/mi-horario | Horario semanal del docente |
| GET | /docente-panel/paralelos/:id/estudiantes | Lista estudiantes del paralelo |
| GET | /docente-panel/paralelos/:id/actividades | Actividades del paralelo |
| POST | /docente-panel/paralelos/:id/actividades | Crear actividad |
| PATCH | /docente-panel/actividades/:id | Actualizar actividad |
| DELETE | /docente-panel/actividades/:id | Eliminar actividad |
| GET | /docente-panel/paralelos/:id/asistencias | Asistencias por fecha |
| POST | /docente-panel/paralelos/:id/asistencias | Guardar asistencias en lote |
| GET | /docente-panel/paralelos/:id/dias-clase | Días de clase del paralelo |
| GET | /docente-panel/actividades/:id/calificaciones | Calificaciones por actividad |
| POST | /docente-panel/actividades/:id/calificaciones | Guardar calificaciones en lote |
| POST | /docente-panel/actividades/:id/publicar | Publicar calificaciones |
| GET | /docente-panel/paralelos/:id/politicas-calificacion | Ver políticas |
| PUT | /docente-panel/paralelos/:id/politicas-calificacion | Actualizar políticas |

**Comandos para ejecutar las pruebas**

```bash
# Pruebas del servidor — módulos relacionados con el Panel Docente
cd server
npx jest --testPathPattern "modules/docentes|modules/estudiantes|modules/matriculas|modules/cursos|modules/horarios"

# Pruebas del cliente — servicios relacionados
cd client
npx vitest run src/modules/docentes/test src/modules/estudiantes/test src/modules/matricula/test src/modules/cursos/test
```
