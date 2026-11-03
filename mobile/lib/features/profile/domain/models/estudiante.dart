class Estudiante {
  final String id;
  final String nombre;
  final String apellido;
  final String segundoApellido;
  final String? correo;
  final String? appUsuario;
  final String? imagen;
  final String tipo;

  const Estudiante({
    required this.id,
    required this.nombre,
    required this.apellido,
    required this.segundoApellido,
    this.correo,
    this.appUsuario,
    this.imagen,
    required this.tipo,
  });
}
