import 'package:mobile_app/features/asistencias/data/models/asistencia_response_model.dart';
import 'package:mobile_app/features/calificaciones/data/models/calificacion_response_model.dart';
import 'package:mobile_app/features/cursos/data/models/curso_response_model.dart';
import 'package:mobile_app/features/estudiantes/data/models/horario_hoy_response_model.dart';
import 'package:mobile_app/features/estudiantes/data/services/estudiante_service.dart';
import 'package:mobile_app/features/estudiantes/domain/repositories/estudiante_repository.dart';
import 'package:mobile_app/features/rendimiento/data/models/rendimiento_response_model.dart';

class EstudianteRepositoryImpl implements EstudianteRepository {
  final EstudianteService service;

  EstudianteRepositoryImpl({required this.service});

  @override
  Future<List<CursoResponseModel>> getCursos() => service.getCursos();

  @override
  Future<List<CalificacionesGroupModel>> getCalificaciones() =>
      service.getCalificaciones();

  @override
  Future<List<AsistenciasGroupModel>> getAsistencias() =>
      service.getAsistencias();

  @override
  Future<RendimientoResponseModel> getRendimiento() =>
      service.getRendimiento();

  @override
  Future<HorarioHoyResponseModel> getHorarioHoy() => service.getHorarioHoy();

  @override
  Future<void> registrarTokenFcm(String token) => service.registrarTokenFcm(token);
}
