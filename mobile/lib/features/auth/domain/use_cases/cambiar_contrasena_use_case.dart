import 'package:mobile_app/features/auth/domain/repositories/auth_repository.dart';

class CambiarContrasenaUseCase {
  final AuthRepository repository;

  CambiarContrasenaUseCase({required this.repository});

  Future<void> execute({
    required String contrasenaActual,
    required String contrasenaNueva,
  }) async {
    if (contrasenaActual.isEmpty) {
      throw Exception('Ingresa tu contraseña actual');
    }
    if (contrasenaNueva.length < 6) {
      throw Exception('La nueva contraseña debe tener al menos 6 caracteres');
    }
    if (contrasenaActual == contrasenaNueva) {
      throw Exception('La nueva contraseña debe ser diferente a la actual');
    }

    await repository.cambiarContrasena(
      contrasenaActual: contrasenaActual,
      contrasenaNueva: contrasenaNueva,
    );
  }
}
