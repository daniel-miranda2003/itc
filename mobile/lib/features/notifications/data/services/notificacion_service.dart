import 'package:dio/dio.dart';
import 'package:get_it/get_it.dart';
import 'package:mobile_app/core/network/dio_client.dart';
import 'package:mobile_app/features/notifications/data/models/notificacion_model.dart';

class NotificacionService {
  final Dio _dio = GetIt.instance<DioClient>().dio;

  Future<List<NotificacionModel>> listar() async {
    final response = await _dio.get('/mobile/notificaciones');
    final list = response.data['data'] as List;
    return list
        .map((e) => NotificacionModel.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<int> noLeidas() async {
    final response = await _dio.get('/mobile/notificaciones/no-leidas');
    return response.data['data']['count'] as int;
  }

  Future<void> marcarLeida(String id) async {
    await _dio.patch('/mobile/notificaciones/$id/leer');
  }

  Future<void> marcarTodasLeidas() async {
    await _dio.put('/mobile/notificaciones/leer-todas');
  }

  Future<void> eliminar(String id) async {
    await _dio.delete('/mobile/notificaciones/$id');
  }
}
