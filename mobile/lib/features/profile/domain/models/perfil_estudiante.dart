class PerfilEstudiante {
  final String id;
  final String nombre;
  final String apellido;
  final String segundoApellido;
  final String? ci;
  final String? correo;
  final String telefono;
  final String genero;
  final String? fechaNacimiento;
  final String? lugarNacimiento;
  final String? imagen;
  final String? appUsuario;

  const PerfilEstudiante({
    required this.id,
    required this.nombre,
    required this.apellido,
    required this.segundoApellido,
    this.ci,
    this.correo,
    required this.telefono,
    required this.genero,
    this.fechaNacimiento,
    this.lugarNacimiento,
    this.imagen,
    this.appUsuario,
  });

  String get nombreCompleto => '$nombre $apellido $segundoApellido'.trim();
}
