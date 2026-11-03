import 'package:mobile_app/features/profile/domain/models/contacto_estudiante.dart';
import 'package:mobile_app/features/profile/domain/models/perfil_estudiante.dart';

abstract class PerfilRepository {
  Future<PerfilEstudiante> getPerfil();
  Future<List<ContactoEstudiante>> getContactos();
}
