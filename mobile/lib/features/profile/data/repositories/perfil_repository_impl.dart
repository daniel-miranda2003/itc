import 'package:mobile_app/features/profile/data/services/perfil_service.dart';
import 'package:mobile_app/features/profile/domain/models/contacto_estudiante.dart';
import 'package:mobile_app/features/profile/domain/models/perfil_estudiante.dart';
import 'package:mobile_app/features/profile/domain/repositories/perfil_repository.dart';

class PerfilRepositoryImpl implements PerfilRepository {
  final PerfilService perfilService;

  PerfilRepositoryImpl({required this.perfilService});

  @override
  Future<PerfilEstudiante> getPerfil() async {
    final model = await perfilService.getPerfil();
    return PerfilEstudiante(
      id: model.id,
      nombre: model.nombre,
      apellido: model.apellido,
      segundoApellido: model.segundoApellido,
      ci: model.ci,
      correo: model.correo,
      telefono: model.telefono,
      genero: model.genero,
      fechaNacimiento: model.fechaNacimiento,
      lugarNacimiento: model.lugarNacimiento,
      imagen: model.imagen,
      appUsuario: model.appUsuario,
    );
  }

  @override
  Future<List<ContactoEstudiante>> getContactos() async {
    final models = await perfilService.getContactos();
    return models
        .map((m) => ContactoEstudiante(
              id: m.id,
              nombreCompleto: m.nombreCompleto,
              relacion: m.relacion,
              telefono: m.telefono,
            ))
        .toList();
  }
}
