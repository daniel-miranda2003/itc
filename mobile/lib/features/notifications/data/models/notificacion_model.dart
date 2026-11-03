class NotificacionModel {
  final String id;
  final String titulo;
  final String mensaje;
  final String nivel;
  final Map<String, dynamic>? datos;
  DateTime? leidoEn;
  final DateTime creadoEn;

  NotificacionModel({
    required this.id,
    required this.titulo,
    required this.mensaje,
    required this.nivel,
    this.datos,
    this.leidoEn,
    required this.creadoEn,
  });

  bool get leida => leidoEn != null;

  factory NotificacionModel.fromJson(Map<String, dynamic> json) {
    return NotificacionModel(
      id: json['id'] as String,
      titulo: json['titulo'] as String,
      mensaje: json['mensaje'] as String,
      nivel: json['nivel'] as String? ?? 'info',
      datos: json['datos'] as Map<String, dynamic>?,
      leidoEn: json['leidoEn'] != null
          ? DateTime.parse(json['leidoEn'] as String)
          : null,
      creadoEn: DateTime.parse(json['creadoEn'] as String),
    );
  }
}
