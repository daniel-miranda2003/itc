class ContactoResponseModel {
  final String id;
  final String nombreCompleto;
  final String relacion;
  final String telefono;

  const ContactoResponseModel({
    required this.id,
    required this.nombreCompleto,
    required this.relacion,
    required this.telefono,
  });

  factory ContactoResponseModel.fromJson(Map<String, dynamic> json) {
    return ContactoResponseModel(
      id: json['id'] ?? '',
      nombreCompleto: json['nombreCompleto'] ?? '',
      relacion: json['relacion'] ?? '',
      telefono: json['telefono'] ?? '',
    );
  }
}
