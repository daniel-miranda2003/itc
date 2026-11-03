import 'package:mobile_app/features/estudiantes/data/models/estudiante_data_model.dart';

class LoginResponseModel {
  final bool success;
  final String message;
  final EstudianteDataModel? data;

  const LoginResponseModel({
    required this.success,
    required this.message,
    this.data,
  });

  factory LoginResponseModel.fromJson(Map<String, dynamic> json) {
    return LoginResponseModel(
      success: json['success'] ?? false,
      message: json['message'] ?? '',
      data: json['data'] != null
          ? EstudianteDataModel.fromJson(json['data'])
          : null,
    );
  }
}
