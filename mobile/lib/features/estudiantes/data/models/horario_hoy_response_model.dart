class HorarioHoyResponseModel {
  final String diaSemana;
  final DateTime fecha;
  final List<HorarioHoyItemModel> horarios;

  HorarioHoyResponseModel({
    required this.diaSemana,
    required this.fecha,
    required this.horarios,
  });

  factory HorarioHoyResponseModel.fromJson(Map<String, dynamic> json) =>
      HorarioHoyResponseModel(
        diaSemana: json['diaSemana'] as String,
        fecha: DateTime.parse(json['fecha'] as String),
        horarios: (json['horarios'] as List)
            .map((e) =>
                HorarioHoyItemModel.fromJson(e as Map<String, dynamic>))
            .toList(),
      );
}

class HorarioHoyItemModel {
  final String curso;
  final String paralelo;
  final String turno;
  final String horaInicio;
  final String horaFin;
  final String? aula;
  final String? aulaCodigo;
  final DocenteShortModel docente;

  HorarioHoyItemModel({
    required this.curso,
    required this.paralelo,
    required this.turno,
    required this.horaInicio,
    required this.horaFin,
    this.aula,
    this.aulaCodigo,
    required this.docente,
  });

  factory HorarioHoyItemModel.fromJson(Map<String, dynamic> json) =>
      HorarioHoyItemModel(
        curso: json['curso'] as String,
        paralelo: json['paralelo'] as String,
        turno: json['turno'] as String,
        horaInicio: json['horaInicio'] as String,
        horaFin: json['horaFin'] as String,
        aula: json['aula'] as String?,
        aulaCodigo: json['aulaCodigo'] as String?,
        docente: DocenteShortModel.fromJson(
            json['docente'] as Map<String, dynamic>),
      );
}

class DocenteShortModel {
  final String nombre;
  final String apellido;

  DocenteShortModel({required this.nombre, required this.apellido});

  factory DocenteShortModel.fromJson(Map<String, dynamic> json) =>
      DocenteShortModel(
        nombre: json['nombre'] as String,
        apellido: json['apellido'] as String,
      );
}
