## 3.3.5 ITERACIÓN 5: OPTIMIZACIÓN DE SEGURIDAD Y DATOS

### 3.3.5.1 Etapa de planificación

**a) Historias de Usuario**

**Tabla 3.XX Historia de Usuario: Gestión de permisos**

| Historia de usuario: HU-23 | Gestión de permisos del sistema |
|---|---|
| Como | administrador |
| Quiero | crear, editar, desactivar y eliminar permisos del sistema |
| Para | definir las acciones permitidas en cada módulo |
| **Criterios de Aceptación** | • CRUD completo de permisos<br>• Asignar nombre, descripción y módulo<br>• Activar/desactivar permisos<br>• Búsqueda y filtrado por módulo |
| **Iteración:** 5 | **Prioridad:** Alta | **Estimación:** 5 Puntos |

**Tabla 3.XX Historia de Usuario: Gestión de roles con asignación de permisos**

| Historia de usuario: HU-24 | Gestión de roles con asignación de permisos |
|---|---|
| Como | administrador |
| Quiero | crear roles y asignarles permisos específicos |
| Para | controlar el acceso granular a las funcionalidades del sistema |
| **Criterios de Aceptación** | • CRUD completo de roles<br>• Asignar múltiples permisos por rol<br>• Visualizar permisos asignados con badges de módulo<br>• Activar/desactivar roles |
| **Iteración:** 5 | **Prioridad:** Alta | **Estimación:** 5 Puntos |

**Tabla 3.XX Historia de Usuario: Control de acceso basado en roles (RBAC)**

| Historia de usuario: HU-25 | Control de acceso basado en roles |
|---|---|
| Como | administrador |
| Quiero | que el sistema valide automáticamente si un usuario tiene el permiso necesario antes de ejecutar una acción |
| Para | garantizar la seguridad y evitar accesos no autorizados |
| **Criterios de Aceptación** | • Middleware que verifica permiso específico<br>• Usuarios ADMIN omiten todas las verificaciones<br>• Respuesta 403 si no tiene permiso<br>• Integración con frontend para ocultar acciones no permitidas |
| **Iteración:** 5 | **Prioridad:** Alta | **Estimación:** 5 Puntos |

**Tabla 3.XX Historia de Usuario: Creación de respaldos de base de datos**

| Historia de usuario: HU-26 | Creación de respaldos de base de datos |
|---|---|
| Como | administrador |
| Quiero | generar respaldos completos (FULL) e incrementales de la base de datos |
| Para | garantizar la disponibilidad y recuperación de la información |
| **Criterios de Aceptación** | • Seleccionar tipo FULL o INCREMENTAL<br>• Ejecutar pg_dump asíncrono<br>• Calcular hash SHA-256 del respaldo<br>• Registrar tamaño, duración y estado |
| **Iteración:** 5 | **Prioridad:** Alta | **Estimación:** 3 Puntos |

**Tabla 3.XX Historia de Usuario: Limpieza automática de respaldos antiguos**

| Historia de usuario: HU-27 | Limpieza automática de respaldos antiguos |
|---|---|
| Como | administrador |
| Quiero | configurar la retención de respaldos (30 días FULL, 7 días INCREMENTAL) y eliminar los antiguos automáticamente |
| Para | optimizar el uso de almacenamiento |
| **Criterios de Aceptación** | • FULL: retención 30 días por defecto<br>• INCREMENTAL: retención 7 días por defecto<br>• Eliminación automática de respaldos expirados<br>• Trigger manual de limpieza |
| **Iteración:** 5 | **Prioridad:** Media | **Estimación:** 2 Puntos |

**Tabla 3.XX Historia de Usuario: Desactivación masiva de entidades**

| Historia de usuario: HU-28 | Desactivación masiva de entidades |
|---|---|
| Como | administrador |
| Quiero | seleccionar múltiples registros y desactivarlos en lote (bulk disable) |
| Para | gestionar eficientemente el estado de programas, paralelos, cursos, etc. |
| **Criterios de Aceptación** | • Seleccionar múltiples registros en tabla<br>• Botón de desactivación masiva<br>• Confirmación antes de ejecutar<br>• Actualizar estado de todos los seleccionados |
| **Iteración:** 5 | **Prioridad:** Media | **Estimación:** 3 Puntos |

### 3.3.5.2 Etapa de diseño

**a) Diagrama de casos de uso**

```plantuml
@startuml
left to right direction
actor Administrador as Admin

rectangle "Seguridad y Datos" {
  usecase "Gestionar permisos" as UC1
  usecase "Gestionar roles" as UC2
  usecase "Asignar permisos a rol" as UC3
  usecase "Crear respaldo FULL" as UC4
  usecase "Crear respaldo INCREMENTAL" as UC5
  usecase "Descargar respaldo" as UC6
  usecase "Restaurar respaldo" as UC7
  usecase "Limpiar respaldos antiguos" as UC8
  usecase "Desactivación masiva" as UC9
}

Admin --> UC1
Admin --> UC2
UC2 --> UC3
Admin --> UC4
Admin --> UC5
Admin --> UC6
Admin --> UC7
Admin --> UC8
Admin --> UC9
@enduml
```

**b) Diagramas de secuencia**

**Figura 3.XX Diagrama de secuencia: Creación de respaldo FULL**

```plantuml
@startuml
actor Administrador
participant "Frontend Vue" as FE
participant "API REST" as API
participant "BackupService" as BS
participant "pg_dump" as PG
participant "Base de Datos" as DB
participant "Sistema Archivos" as FS

Admin -> FE: Solicita respaldo FULL
FE -> API: POST /backups?tipo=FULL
API -> BS: crearBackup(FULL)
BS -> BS: Genera nombre archivo (backup_YYYYMMDD_HHmmss_FULL.sql.gz)
BS -> BS: Ejecuta pg_dump asíncrono
BS -> PG: pg_dump -h host -U user --format=custom dbname | gzip
PG -> DB: Consulta estructura y datos
DB --> PG: Resultado dump
PG --> BS: Stream comprimido
BS --> FS: Escribe archivo .sql.gz
FS --> BS: Confirmación escritura
BS -> BS: Calcula SHA-256 del archivo
BS -> BS: Obtiene tamaño del archivo
BS --> DB: INSERT INTO backups (tipo, archivo, hash, tamaño, estado)
DB --> BS: id del respaldo
BS --> API: { id, tipo, archivo, hash, tamaño, estado }
API --> FE: 201 Created
Admin -> FE: Ve respaldo en tabla
@enduml
```

**Figura 3.XX Diagrama de secuencia: Asignación de permisos a rol**

```plantuml
@startuml
actor Administrador
participant "Frontend Vue" as FE
participant "API REST" as API
participant "RolService" as RS
participant "Base de Datos" as DB

Admin -> FE: Abre edición de rol
FE -> API: GET /roles/:id
API -> RS: obtenerRolConPermisos(id)
RS -> DB: SELECT rol + permisos asociados
DB --> RS: Rol con permisos
RS --> API: { id, nombre, permisos: [...] }
API --> FE: 200 OK
Admin -> FE: Selecciona permisos a asignar
FE -> API: PUT /roles/:id
API -> RS: actualizarRol(id, { permisos: [id1, id2, ...] })
RS -> DB: DELETE roles_permisos WHERE rol_id = X
RS -> DB: INSERT roles_permisos (permiso_id, rol_id)
DB --> RS: Confirmación
RS --> RS: Registra evento en auditoría
RS --> API: { message: "Rol actualizado" }
API --> FE: 200 OK
FE --> Admin: "Rol actualizado exitosamente"
@enduml
```

### 3.3.5.3 Etapa de desarrollo

**Figura 3.XX Gestión de permisos**

*Captura sugerida: Vista `PermisosView.vue` con tabla de permisos (nombre, descripción, módulo, estado) y diálogo de creación/edición.*

**Figura 3.XX Gestión de roles con asignación de permisos**

*Captura sugerida: Vista `RolesView.vue` con tabla de roles y diálogo `DetalleRolDialog.vue` mostrando los permisos asignados con badges de módulo.*

**Figura 3.XX Gestión de respaldos**

*Captura sugerida: Vista `BackupsView.vue` con tabla de respaldos (tipo, archivo, tamaño, hash, estado, fecha) y diálogos de creación y detalle.*

**Figura 3.XX Desactivación masiva**

*Captura sugerida: Vista de tabla (ej. ProgramasView) con checkboxes en filas y botón de "Desactivar seleccionados" en la barra de acciones.*

### 3.3.5.4 Etapa de pruebas

**Tabla 3.XX Resultados generales de las pruebas**

| Métrica | Resultado |
|---|---|
| Total de pruebas ejecutadas | 305 |
| Pruebas exitosas | 305 |
| Pruebas fallidas | 0 |
| Porcentaje de éxito | 100% |

**Endpoints principales de Permisos**

| Método | Ruta | Descripción |
|---|---|---|
| GET | /permisos | Listar permisos paginados |
| GET | /permisos/:id | Obtener permiso por ID |
| POST | /permisos | Crear permiso |
| PUT | /permisos/:id | Actualizar permiso |
| PATCH | /permisos/:id/estado | Activar/desactivar permiso |
| DELETE | /permisos/:id | Eliminar permiso |

**Endpoints principales de Roles**

| Método | Ruta | Descripción |
|---|---|---|
| GET | /roles | Listar roles paginados |
| GET | /roles/:id | Obtener rol con permisos |
| POST | /roles | Crear rol |
| PUT | /roles/:id | Actualizar rol (incluye permisos) |
| PATCH | /roles/:id/estado | Activar/desactivar rol |
| DELETE | /roles/:id | Eliminar rol |

**Endpoints principales de Backups**

| Método | Ruta | Descripción |
|---|---|---|
| GET | /backups | Listar respaldos paginados |
| GET | /backups/:id | Obtener detalle del respaldo |
| POST | /backups | Crear respaldo FULL o INCREMENTAL |
| POST | /backups/:id/restaurar | Restaurar respaldo |
| GET | /backups/:id/descargar | Descargar archivo de respaldo |
| DELETE | /backups/:id | Eliminar respaldo |
| DELETE | /backups/cleanup | Limpiar respaldos según retención |
| POST | /backups/:id/reintentar | Reintentar respaldo fallido |

**Funcionamiento del middleware `requirePermiso`**

El middleware `authorize.middleware.ts` verifica:
1. Si el usuario autenticado tiene rol `ADMINISTRADOR`, automáticamente permite el acceso (bypass).
2. Si no, busca en la tabla `roles_permisos` si el rol del usuario tiene el permiso solicitado.
3. Si no tiene el permiso, responde con `403 Forbidden`.
4. En el frontend, el composable `usePermiso` y el componente `PermisoBadge` ocultan botones y acciones cuando el usuario no tiene el permiso necesario.

**Comandos para ejecutar las pruebas**

```bash
# Pruebas del servidor — módulos de seguridad (permisos y roles)
cd server
npx jest --testPathPattern "modules/permisos|modules/roles"

# Pruebas del cliente — servicios relacionados
cd client
npx vitest run src/modules/auth/test
```
