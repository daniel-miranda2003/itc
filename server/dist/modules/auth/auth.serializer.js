import { serializeUsuario } from "@/modules/usuarios/usuario.service";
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
        };
    }
    const serialized = serializeUsuario(user);
    return {
        ...serialized,
        tipo: "usuario",
    };
}
