class CalificacionesGroupModel {
  final GestionInfo gestion;
  final CursoInfo curso;
  final String paralelo;
  final double promedio;
  final List<ActividadModel> actividades;

  CalificacionesGroupModel({
    required this.gestion,
    required this.curso,
    required this.paralelo,
    required this.promedio,
    required this.actividades,
  });

  factory CalificacionesGroupModel.fromJson(Map<String, dynamic> json) =>
      CalificacionesGroupModel(
        gestion: GestionInfo.fromJson(json['gestion'] as Map<String, dynamic>),
        curso: CursoInfo.fromJson(json['curso'] as Map<String, dynamic>),
        paralelo: json['paralelo'] as String,
        promedio: (json['promedio'] as num).toDouble(),
        actividades: (json['actividades'] as List)
            .map((e) => ActividadModel.fromJson(e as Map<String, dynamic>))
            .toList(),
      );
}

class GestionInfo {
  final String id;
  final String nombre;
  final bool esActual;

  GestionInfo({required this.id, required this.nombre, required this.esActual});

  factory GestionInfo.fromJson(Map<String, dynamic> json) => GestionInfo(
        id: json['id'] as String,
        nombre: json['nombre'] as String,
        esActual: json['esActual'] as bool,
      );
}

class CursoInfo {
  final String id;
  final String nombre;

  CursoInfo({required this.id, required this.nombre});

  factory CursoInfo.fromJson(Map<String, dynamic> json) => CursoInfo(
        id: json['id'] as String,
        nombre: json['nombre'] as String,
      );
}

class ActividadModel {
  final String titulo;
  final String tipo;
  final double? pesoPct;
  final double puntaje;
  final DateTime? fechaEntrega;
  final bool publicada;

  ActividadModel({
    required this.titulo,
    required this.tipo,
    this.pesoPct,
    required this.puntaje,
    this.fechaEntrega,
    required this.publicada,
  });

  factory ActividadModel.fromJson(Map<String, dynamic> json) => ActividadModel(
        titulo: json['titulo'] as String,
        tipo: json['tipo'] as String,
        pesoPct: (json['pesoPct'] as num?)?.toDouble(),
        puntaje: (json['puntaje'] as num).toDouble(),
        fechaEntrega: json['fechaEntrega'] != null
            ? DateTime.parse(json['fechaEntrega'] as String)
            : null,
        publicada: json['publicada'] as bool,
      );
}
