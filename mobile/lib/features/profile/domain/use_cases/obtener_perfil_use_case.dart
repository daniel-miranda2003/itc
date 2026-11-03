import 'package:mobile_app/features/profile/domain/models/contacto_estudiante.dart';
import 'package:mobile_app/features/profile/domain/models/perfil_estudiante.dart';
import 'package:mobile_app/features/profile/domain/repositories/perfil_repository.dart';

class ObtenerPerfilUseCase {
  final PerfilRepository repository;

  ObtenerPerfilUseCase({required this.repository});

  Future<PerfilEstudiante> getPerfil() => repository.getPerfil();

  Future<List<ContactoEstudiante>> getContactos() =>
      repository.getContactos();
}
