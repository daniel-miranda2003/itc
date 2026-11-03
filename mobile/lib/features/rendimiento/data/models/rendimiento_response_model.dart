class RendimientoResponseModel {
  final double promedioGeneral;
  final int totalCursos;
  final int totalActividadesEvaluadas;
  final List<RendimientoCursoModel> cursos;

  RendimientoResponseModel({
    required this.promedioGeneral,
    required this.totalCursos,
    required this.totalActividadesEvaluadas,
    required this.cursos,
  });

  factory RendimientoResponseModel.fromJson(Map<String, dynamic> json) =>
      RendimientoResponseModel(
        promedioGeneral: (json['promedioGeneral'] as num).toDouble(),
        totalCursos: json['totalCursos'] as int,
        totalActividadesEvaluadas: json['totalActividadesEvaluadas'] as int,
        cursos: (json['cursos'] as List)
            .map((e) =>
                RendimientoCursoModel.fromJson(e as Map<String, dynamic>))
            .toList(),
      );
}

class RendimientoCursoModel {
  final CursoMiniModel curso;
  final String paralelo;
  final double? promedio;
  final int actividadesEvaluadas;
  final int? asistencia;
  final int? totalClases;

  RendimientoCursoModel({
    required this.curso,
    required this.paralelo,
    this.promedio,
    required this.actividadesEvaluadas,
    this.asistencia,
    this.totalClases,
  });

  factory RendimientoCursoModel.fromJson(Map<String, dynamic> json) =>
      RendimientoCursoModel(
        curso:
            CursoMiniModel.fromJson(json['curso'] as Map<String, dynamic>),
        paralelo: json['paralelo'] as String,
        promedio: (json['promedio'] as num?)?.toDouble(),
        actividadesEvaluadas: json['actividadesEvaluadas'] as int,
        asistencia: json['asistencia'] as int?,
        totalClases: json['totalClases'] as int?,
      );
}

class CursoMiniModel {
  final String id;
  final String nombre;
  final String gestion;

  CursoMiniModel({required this.id, required this.nombre, required this.gestion});

  factory CursoMiniModel.fromJson(Map<String, dynamic> json) => CursoMiniModel(
        id: json['id'] as String,
        nombre: json['nombre'] as String,
        gestion: json['gestion'] as String,
      );
}
