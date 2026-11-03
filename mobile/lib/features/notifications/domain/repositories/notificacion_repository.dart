import 'package:mobile_app/features/notifications/data/models/notificacion_model.dart';

abstract class NotificacionRepository {
  Future<List<NotificacionModel>> listar();
  Future<int> noLeidas();
  Future<void> marcarLeida(String id);
  Future<void> marcarTodasLeidas();
  Future<void> eliminar(String id);
}
