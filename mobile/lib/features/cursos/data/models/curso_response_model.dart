class CursoResponseModel {
  final String id;
  final String nombre;
  final String? descripcion;
  final DateTime fechaInicio;
  final DateTime? fechaFin;
  final String modalidad;
  final GestionModel gestion;
  final ParaleloModel paralelo;
  final DocenteModel docente;
  final List<HorarioModel> horarios;
  final DateTime fechaInscripcion;

  CursoResponseModel({
    required this.id,
    required this.nombre,
    this.descripcion,
    required this.fechaInicio,
    this.fechaFin,
    required this.modalidad,
    required this.gestion,
    required this.paralelo,
    required this.docente,
    required this.horarios,
    required this.fechaInscripcion,
  });

  factory CursoResponseModel.fromJson(Map<String, dynamic> json) =>
      CursoResponseModel(
        id: json['id'] as String,
        nombre: json['nombre'] as String,
        descripcion: json['descripcion'] as String?,
        fechaInicio: DateTime.parse(json['fechaInicio'] as String),
        fechaFin: json['fechaFin'] != null
            ? DateTime.parse(json['fechaFin'] as String)
            : null,
        modalidad: json['modalidad'] as String,
        gestion: GestionModel.fromJson(json['gestion'] as Map<String, dynamic>),
        paralelo:
            ParaleloModel.fromJson(json['paralelo'] as Map<String, dynamic>),
        docente:
            DocenteModel.fromJson(json['docente'] as Map<String, dynamic>),
        horarios: (json['horarios'] as List)
            .map((e) => HorarioModel.fromJson(e as Map<String, dynamic>))
            .toList(),
        fechaInscripcion: DateTime.parse(json['fechaInscripcion'] as String),
      );
}

class GestionModel {
  final String id;
  final String nombre;
  final bool esActual;

  GestionModel({required this.id, required this.nombre, required this.esActual});

  factory GestionModel.fromJson(Map<String, dynamic> json) => GestionModel(
        id: json['id'] as String,
        nombre: json['nombre'] as String,
        esActual: json['esActual'] as bool,
      );
}

class ParaleloModel {
  final String codigo;
  final String nombre;
  final String turno;

  ParaleloModel({required this.codigo, required this.nombre, required this.turno});

  factory ParaleloModel.fromJson(Map<String, dynamic> json) => ParaleloModel(
        codigo: json['codigo'] as String,
        nombre: json['nombre'] as String,
        turno: json['turno'] as String,
      );
}

class DocenteModel {
  final String id;
  final String nombre;
  final String apellido;
  final String? segundoApellido;

  DocenteModel({
    required this.id,
    required this.nombre,
    required this.apellido,
    this.segundoApellido,
  });

  factory DocenteModel.fromJson(Map<String, dynamic> json) => DocenteModel(
        id: json['id'] as String,
        nombre: json['nombre'] as String,
        apellido: json['apellido'] as String,
        segundoApellido: json['segundoApellido'] as String?,
      );

  String get nombreCompleto =>
      '$nombre $apellido${segundoApellido != null ? ' $segundoApellido' : ''}';
}

class HorarioModel {
  final String diaSemana;
  final String horaInicio;
  final String horaFin;
  final String? aula;
  final String? aulaCodigo;

  HorarioModel({
    required this.diaSemana,
    required this.horaInicio,
    required this.horaFin,
    this.aula,
    this.aulaCodigo,
  });

  factory HorarioModel.fromJson(Map<String, dynamic> json) => HorarioModel(
        diaSemana: json['diaSemana'] as String,
        horaInicio: json['horaInicio'] as String,
        horaFin: json['horaFin'] as String,
        aula: json['aula'] as String?,
        aulaCodigo: json['aulaCodigo'] as String?,
      );
}
