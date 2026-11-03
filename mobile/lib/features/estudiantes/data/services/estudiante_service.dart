import 'package:dio/dio.dart';
import 'package:get_it/get_it.dart';
import 'package:mobile_app/core/network/dio_client.dart';
import 'package:mobile_app/features/asistencias/data/models/asistencia_response_model.dart';
import 'package:mobile_app/features/calificaciones/data/models/calificacion_response_model.dart';
import 'package:mobile_app/features/cursos/data/models/curso_response_model.dart';
import 'package:mobile_app/features/estudiantes/data/models/horario_hoy_response_model.dart';
import 'package:mobile_app/features/rendimiento/data/models/rendimiento_response_model.dart';

class EstudianteService {
  final Dio _dio = GetIt.instance<DioClient>().dio;

  Future<List<CursoResponseModel>> getCursos() async {
    final response = await _dio.get('/mobile/estudiantes/mis-cursos');
    final list = response.data['data'] as List;
    return list
        .map((e) => CursoResponseModel.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<List<CalificacionesGroupModel>> getCalificaciones() async {
    final response = await _dio.get('/mobile/estudiantes/mis-calificaciones');
    final list = response.data['data'] as List;
    return list
        .map((e) =>
            CalificacionesGroupModel.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<List<AsistenciasGroupModel>> getAsistencias() async {
    final response = await _dio.get('/mobile/estudiantes/mis-asistencias');
    final list = response.data['data'] as List;
    return list
        .map((e) => AsistenciasGroupModel.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<RendimientoResponseModel> getRendimiento() async {
    final response = await _dio.get('/mobile/estudiantes/mi-rendimiento');
    return RendimientoResponseModel.fromJson(response.data['data'] as Map<String, dynamic>);
  }

  Future<HorarioHoyResponseModel> getHorarioHoy() async {
    final response = await _dio.get('/mobile/estudiantes/horario-hoy');
    return HorarioHoyResponseModel.fromJson(response.data['data'] as Map<String, dynamic>);
  }

  Future<void> registrarTokenFcm(String token) async {
    await _dio.post(
      '/mobile/estudiantes/registrar-token-fcm',
      data: {'token': token},
    );
  }
}
