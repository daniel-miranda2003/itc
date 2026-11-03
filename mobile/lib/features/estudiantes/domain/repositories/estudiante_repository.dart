import 'package:mobile_app/features/asistencias/data/models/asistencia_response_model.dart';
import 'package:mobile_app/features/calificaciones/data/models/calificacion_response_model.dart';
import 'package:mobile_app/features/cursos/data/models/curso_response_model.dart';
import 'package:mobile_app/features/estudiantes/data/models/horario_hoy_response_model.dart';
import 'package:mobile_app/features/rendimiento/data/models/rendimiento_response_model.dart';

abstract class EstudianteRepository {
  Future<List<CursoResponseModel>> getCursos();
  Future<List<CalificacionesGroupModel>> getCalificaciones();
  Future<List<AsistenciasGroupModel>> getAsistencias();
  Future<RendimientoResponseModel> getRendimiento();
  Future<HorarioHoyResponseModel> getHorarioHoy();
  Future<void> registrarTokenFcm(String token);
}
