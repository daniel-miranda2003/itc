import 'package:dio/dio.dart';
import 'package:get_it/get_it.dart';
import 'package:mobile_app/core/network/dio_client.dart';
import 'package:mobile_app/features/profile/data/models/contacto_response_model.dart';
import 'package:mobile_app/features/profile/data/models/perfil_response_model.dart';

class PerfilService {
  final Dio _dio = GetIt.instance<DioClient>().dio;

  Future<PerfilResponseModel> getPerfil() async {
    final response = await _dio.get('/mobile/estudiantes/perfil');
    return PerfilResponseModel.fromJson(response.data['data']);
  }

  Future<List<ContactoResponseModel>> getContactos() async {
    final response = await _dio.get('/mobile/estudiantes/contactos');
    final list = response.data['data'] as List;
    return list
        .map((e) => ContactoResponseModel.fromJson(e as Map<String, dynamic>))
        .toList();
  }
}
