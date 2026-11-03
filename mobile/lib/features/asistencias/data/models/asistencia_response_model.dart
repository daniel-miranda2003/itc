class AsistenciasGroupModel {
  final GestionInfo gestion;
  final CursoInfo curso;
  final String paralelo;
  final int total;
  final int presente;
  final int ausente;
  final int licencia;
  final int tarde;
  final List<AsistenciaRegistroModel> registros;

  AsistenciasGroupModel({
    required this.gestion,
    required this.curso,
    required this.paralelo,
    required this.total,
    required this.presente,
    required this.ausente,
    required this.licencia,
    required this.tarde,
    required this.registros,
  });

  factory AsistenciasGroupModel.fromJson(Map<String, dynamic> json) =>
      AsistenciasGroupModel(
        gestion: GestionInfo.fromJson(json['gestion'] as Map<String, dynamic>),
        curso: CursoInfo.fromJson(json['curso'] as Map<String, dynamic>),
        paralelo: json['paralelo'] as String,
        total: json['total'] as int,
        presente: json['presente'] as int,
        ausente: json['ausente'] as int,
        licencia: json['licencia'] as int,
        tarde: json['tarde'] as int,
        registros: (json['registros'] as List)
            .map((e) =>
                AsistenciaRegistroModel.fromJson(e as Map<String, dynamic>))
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

class AsistenciaRegistroModel {
  final DateTime fecha;
  final String estado;
  final DateTime? entradaEn;
  final DateTime? salidaEn;
  final String? justificacion;

  AsistenciaRegistroModel({
    required this.fecha,
    required this.estado,
    this.entradaEn,
    this.salidaEn,
    this.justificacion,
  });

  factory AsistenciaRegistroModel.fromJson(Map<String, dynamic> json) =>
      AsistenciaRegistroModel(
        fecha: DateTime.parse(json['fecha'] as String),
        estado: json['estado'] as String,
        entradaEn: json['entradaEn'] != null
            ? DateTime.parse(json['entradaEn'] as String)
            : null,
        salidaEn: json['salidaEn'] != null
            ? DateTime.parse(json['salidaEn'] as String)
            : null,
        justificacion: json['justificacion'] as String?,
      );
}
