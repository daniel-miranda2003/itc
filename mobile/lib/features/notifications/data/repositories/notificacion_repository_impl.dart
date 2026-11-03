import 'package:mobile_app/features/notifications/data/models/notificacion_model.dart';
import 'package:mobile_app/features/notifications/data/services/notificacion_service.dart';
import 'package:mobile_app/features/notifications/domain/repositories/notificacion_repository.dart';

class NotificacionRepositoryImpl implements NotificacionRepository {
  final NotificacionService service;

  NotificacionRepositoryImpl({required this.service});

  @override
  Future<List<NotificacionModel>> listar() => service.listar();

  @override
  Future<int> noLeidas() => service.noLeidas();

  @override
  Future<void> marcarLeida(String id) => service.marcarLeida(id);

  @override
  Future<void> marcarTodasLeidas() => service.marcarTodasLeidas();

  @override
  Future<void> eliminar(String id) => service.eliminar(id);
}
