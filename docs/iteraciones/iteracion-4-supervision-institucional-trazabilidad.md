## 3.3.4 ITERACIÓN 4: SUPERVISIÓN INSTITUCIONAL Y TRAZABILIDAD

### 3.3.4.1 Etapa de planificación

**a) Historias de Usuario**

**Tabla 3.XX Historia de Usuario: Dashboard institucional con KPIs**

| Historia de usuario: HU-17 | Dashboard institucional |
|---|---|
| Como | administrador |
| Quiero | ver un dashboard con indicadores clave (matriculados por periodo, docentes activos, distribución por curso y programa) |
| Para | monitorear el estado general de la institución |
| **Criterios de Aceptación** | • Visualizar total de estudiantes matriculados<br>• Ver cantidad de docentes activos<br>• Ver distribución por curso y programa<br>• KPIs actualizados automáticamente |
| **Iteración:** 4 | **Prioridad:** Alta | **Estimación:** 5 Puntos |

**Tabla 3.XX Historia de Usuario: Administración de asistencias**

| Historia de usuario: HU-18 | Administración de asistencias |
|---|---|
| Como | administrador |
| Quiero | consultar y editar las asistencias de cualquier paralelo y fecha |
| Para | supervisar el registro de asistencia de los docentes |
| **Criterios de Aceptación** | • Filtrar por curso, periodo y paralelo<br>• Visualizar asistencia por fecha<br>• Editar registros de asistencia<br>• Ver resumen de estados (presente, ausente, tarde, licencia) |
| **Iteración:** 4 | **Prioridad:** Alta | **Estimación:** 5 Puntos |

**Tabla 3.XX Historia de Usuario: Administración de calificaciones**

| Historia de usuario: HU-19 | Administración de calificaciones |
|---|---|
| Como | administrador |
| Quiero | consultar y modificar las calificaciones de cualquier paralelo y actividad |
| Para | supervisar el registro de notas de los docentes |
| **Criterios de Aceptación** | • Filtrar por curso, periodo y paralelo<br>• Visualizar actividades y calificaciones<br>• Editar notas de estudiantes<br>• Publicar/despublicar calificaciones<br>• Ver políticas de calificación |
| **Iteración:** 4 | **Prioridad:** Alta | **Estimación:** 5 Puntos |

**Tabla 3.XX Historia de Usuario: Reportes de cierre de gestión**

| Historia de usuario: HU-20 | Reportes de cierre de gestión |
|---|---|
| Como | administrador |
| Quiero | generar reportes oficiales (matriculados, asistencias, calificaciones, docentes, resumen) |
| Para | realizar el cierre formal de la gestión académica |
| **Criterios de Aceptación** | • Generar reporte de matriculados por curso<br>• Generar reporte de asistencias por paralelo<br>• Generar reporte de calificaciones por actividad<br>• Generar reporte de docentes por curso<br>• Generar reporte resumen de gestión<br>• Exportar a PDF, Excel y Word |
| **Iteración:** 4 | **Prioridad:** Alta | **Estimación:** 8 Puntos |

**Tabla 3.XX Historia de Usuario: Auditoría de eventos**

| Historia de usuario: HU-21 | Auditoría de eventos del sistema |
|---|---|
| Como | administrador |
| Quiero | consultar el registro de eventos del sistema (creaciones, modificaciones, eliminaciones) |
| Para | auditar las acciones realizadas por los usuarios |
| **Criterios de Aceptación** | • Filtrar por tipo de evento, entidad, usuario y fecha<br>• Visualizar detalles del evento (quién, cuándo, qué cambió)<br>• Actualización en tiempo real (SSE) |
| **Iteración:** 4 | **Prioridad:** Alta | **Estimación:** 5 Puntos |

**Tabla 3.XX Historia de Usuario: Monitoreo de sesiones activas**

| Historia de usuario: HU-22 | Monitoreo de sesiones de usuarios |
|---|---|
| Como | administrador |
| Quiero | ver las sesiones activas e históricas de los usuarios |
| Para | identificar accesos concurrentes y detectar actividad sospechosa |
| **Criterios de Aceptación** | • Listar sesiones activas con usuario, IP, navegador y duración<br>• Ver historial de sesiones cerradas<br>• Forzar cierre de sesión remota<br>• Actualización en tiempo real (SSE) |
| **Iteración:** 4 | **Prioridad:** Media | **Estimación:** 5 Puntos |

### 3.3.4.2 Etapa de diseño

**a) Diagrama de casos de uso**

```plantuml
@startuml
left to right direction
actor Administrador as Admin

rectangle "Supervisión Institucional" {
  usecase "Ver Dashboard KPIs" as UC1
  usecase "Gestionar asistencias" as UC2
  usecase "Gestionar calificaciones" as UC3
  usecase "Generar reportes gestión" as UC4
  usecase "Consultar auditoría" as UC5
  usecase "Monitorear sesiones" as UC6
  usecase "Forzar cierre sesión" as UC7
}

Admin --> UC1
Admin --> UC2
Admin --> UC3
Admin --> UC4
Admin --> UC5
Admin --> UC6
UC6 --> UC7
@enduml
```

**b) Diagramas de secuencia**

**Figura 3.XX Diagrama de secuencia: Generación de reporte de gestión**

```plantuml
@startuml
actor Administrador
participant "Frontend Vue" as FE
participant "API REST" as API
participant "ReporteService" as RS
participant "Base de Datos" as DB

Admin -> FE: Selecciona tipo reporte, periodo, curso
FE -> API: GET /reportes/:tipo?periodo=X&curso=Y
API -> RS: generarReporte(tipo, filtros)
RS -> DB: Consulta datos según tipo
DB --> RS: Datos crudos
RS -> RS: Transforma, agrupa, calcula totales
RS --> API: { filas, columnas, meta }
API --> FE: 200 OK
FE --> Admin: Tabla de datos paginada
Admin -> FE: Solicita exportación PDF
FE -> API: POST /reportes/:tipo/exportar?formato=PDF
API -> RS: exportarReporte(filtros, formato)
RS -> RS: Genera PDF (PDFKit)
RS --> API: Buffer PDF
API --> FE: Stream PDF
FE --> Admin: Descarga del archivo
@enduml
```

**Figura 3.XX Diagrama de secuencia: Auditoría con eventos SSE**

```plantuml
@startuml
actor Administrador
participant "Frontend Vue" as FE
participant "API REST" as API
participant "AuditoriaService" as AS
participant "SSE Emitter" as SSE
participant "Base de Datos" as DB

Admin -> FE: Abre vista de auditoría
FE -> API: GET /auditoria/eventos?pagina=1
API -> AS: listarEventos(filtros)
AS -> DB: SELECT + COUNT
DB --> AS: Eventos paginados
AS --> API: { data, total }
API --> FE: 200 OK
FE -> API: GET /auditoria/eventos/stream (SSE)
SSE --> FE: Evento: "nuevo-evento" (cuando ocurre)
Note right of SSE: El SSE se mantiene abierto\ncon heartbeat cada 30s
Admin -> FE: Filtra por entidad
FE -> API: GET /auditoria/eventos?entidad=X&pagina=1
Loop cada 10s
  FE -> API: GET /auditoria/eventos/nuevos?desde=ID
  API --> FE: Nuevos eventos desde último ID
End
Admin -> FE: Cierra vista
FE -> API: Cierra conexión SSE
@enduml
```

### 3.3.4.3 Etapa de desarrollo

**Figura 3.XX Dashboard institucional**

*Captura sugerida: Vista `DashboardView.vue` con tarjetas de KPIs (estudiantes matriculados, docentes activos, distribución por curso y programa).*

**Figura 3.XX Administración de asistencias**

*Captura sugerida: Vista `AdminAsistenciasView.vue` con filtros de curso/periodo/paralelo, tabla de estudiantes con sus estados de asistencia y botones de edición.*

**Figura 3.XX Administración de calificaciones**

*Captura sugerida: Vista `AdminCalificacionesView.vue` con selector de actividad, tabla de estudiantes con notas editables y botón de publicar.*

**Figura 3.XX Reportes de cierre de gestión**

*Captura sugerida: Vista `ReportesView.vue` con el catálogo de reportes disponibles y vista `ReporteDetalleView.vue` con tabla de datos y toolbar de exportación.*

**Figura 3.XX Auditoría de eventos**

*Captura sugerida: Vista `AuditoriaView.vue` con tabla de eventos filtrable por entidad, tipo de evento y rango de fechas.*

**Figura 3.XX Monitoreo de sesiones**

*Captura sugerida: Vista `SesionesView.vue` con tabla de sesiones activas mostrando usuario, IP, navegador y duración.*

### 3.3.4.4 Etapa de pruebas

**Tabla 3.XX Resultados generales de las pruebas**

| Métrica | Resultado |
|---|---|
| Total de pruebas ejecutadas | 305 |
| Pruebas exitosas | 305 |
| Pruebas fallidas | 0 |
| Porcentaje de éxito | 100% |

**Endpoints principales del Dashboard**

| Método | Ruta | Descripción |
|---|---|---|
| GET | /dashboard | KPIs del dashboard institucional |
| GET | /dashboard/estudiantes-por-programa | Distribución por programa |
| GET | /dashboard/estudiantes-por-curso | Distribución por curso |
| GET | /dashboard/matriculados-por-periodo | Matriculados por periodo |

**Endpoints principales de Reportes**

| Método | Ruta | Descripción |
|---|---|---|
| GET | /reportes/:tipo | Generar reporte con filtros |
| POST | /reportes/:tipo/exportar | Exportar a PDF/Excel/Word |

**Endpoints principales de Auditoría**

| Método | Ruta | Descripción |
|---|---|---|
| GET | /auditoria/eventos | Listar eventos paginados |
| GET | /auditoria/eventos/nuevos | Nuevos eventos desde último ID |
| GET | /auditoria/eventos/stream | SSE de eventos en tiempo real |

**Endpoints principales de Sesiones**

| Método | Ruta | Descripción |
|---|---|---|
| GET | /sesiones | Listar sesiones activas |
| GET | /sesiones/historial | Historial de sesiones |
| DELETE | /sesiones/:id/forzar-cierre | Forzar cierre de sesión |

**Endpoints principales de Admin Panel**

| Método | Ruta | Descripción |
|---|---|---|
| GET | /admin-panel/paralelos | Listar paralelos con filtros |
| GET | /admin-panel/paralelos/:id/asistencias | Asistencias del paralelo |
| PUT | /admin-panel/asistencias/:id | Actualizar asistencia |
| GET | /admin-panel/paralelos/:id/actividades | Actividades del paralelo |
| GET | /admin-panel/actividades/:id/calificaciones | Calificaciones por actividad |
| PUT | /admin-panel/calificaciones/:id | Actualizar calificación |
| POST | /admin-panel/actividades/:id/publicar | Publicar calificaciones |

**Comandos para ejecutar las pruebas**

```bash
# Pruebas del servidor — monitoreo de sesiones
cd server
npx jest --testPathPattern "modules/sesiones"

# Pruebas del cliente — servicios generales e inicio de sesión
cd client
npx vitest run src/modules/auth/test
```
