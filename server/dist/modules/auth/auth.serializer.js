import { serializeUsuario } from "../../modules/usuarios/usuario.service";
import { formatDate, formatDateTime } from "../../utils/date";
export function isDocente(user) {
    return user?.tipo === "docente";
}
export function serializeAuthUser(user) {
    if (isDocente(user)) {
        return {
            id: user.id,
            correo: user.correo,
            nombreUsuario: user.nombreUsuario || `${user.nombre} ${user.apellido}`,
            rol: user.rol || { nombre: "DOCENTE" },
            tipo: "docente",
            imagen: user.imagen || null,
            nombre: user.nombre,
            apellido: user.apellido,
            segundoApellido: user.segundoApellido || null,
            ci: user.ci,
            fechaNacimiento: user.fechaNacimiento
                ? formatDate(user.fechaNacimiento)
                : null,
            fechaNacimientoRaw: user.fechaNacimiento
                ? new Date(user.fechaNacimiento).toISOString()
                : null,
            lugarNacimiento: user.lugarNacimiento || null,
            telefono: user.telefono,
            genero: user.genero,
            especialidad: user.especialidad || null,
            gradoAcademico: user.gradoAcademico || null,
            estado: user.estado,
            creadoEn: formatDateTime(user.creadoEn),
            actualizadoEn: formatDateTime(user.actualizadoEn),
        };
    }
    const serialized = serializeUsuario(user);
    return {
        ...serialized,
        tipo: "usuario",
    };
}
