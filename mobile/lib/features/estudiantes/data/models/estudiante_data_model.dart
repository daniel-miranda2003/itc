class EstudianteDataModel {
  final String id;
  final String nombre;
  final String apellido;
  final String segundoApellido;
  final String? correo;
  final String? appUsuario;
  final String? imagen;
  final String tipo;
  final String? token;

  const EstudianteDataModel({
    required this.id,
    required this.nombre,
    required this.apellido,
    required this.segundoApellido,
    this.correo,
    this.appUsuario,
    this.imagen,
    required this.tipo,
    this.token,
  });

  factory EstudianteDataModel.fromJson(Map<String, dynamic> json) {
    return EstudianteDataModel(
      id: json['id'] ?? '',
      nombre: json['nombre'] ?? '',
      apellido: json['apellido'] ?? '',
      segundoApellido: json['segundoApellido'] ?? '',
      correo: json['correo'],
      appUsuario: json['appUsuario'],
      imagen: json['imagen'],
      tipo: json['tipo'] ?? 'estudiante',
      token: json['token'],
    );
  }
}
