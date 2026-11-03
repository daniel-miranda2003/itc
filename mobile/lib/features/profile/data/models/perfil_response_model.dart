class PerfilResponseModel {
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

  const PerfilResponseModel({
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

  factory PerfilResponseModel.fromJson(Map<String, dynamic> json) {
    return PerfilResponseModel(
      id: json['id'] ?? '',
      nombre: json['nombre'] ?? '',
      apellido: json['apellido'] ?? '',
      segundoApellido: json['segundoApellido'] ?? '',
      ci: json['ci'],
      correo: json['correo'],
      telefono: json['telefono'] ?? '',
      genero: json['genero'] ?? '',
      fechaNacimiento: json['fechaNacimiento'],
      lugarNacimiento: json['lugarNacimiento'],
      imagen: json['imagen'],
      appUsuario: json['appUsuario'],
    );
  }
}
