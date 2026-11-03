import 'package:mobile_app/core/storage/storage_service.dart';
import 'package:mobile_app/features/auth/domain/repositories/auth_repository.dart';

class LoginUseCase {
  final AuthRepository repository;
  final StorageService storageService;

  LoginUseCase({
    required this.repository,
    required this.storageService,
  });

  Future<LoginResult> execute({
    required String usuario,
    required String contrasena,
    required bool rememberMe,
  }) async {
    if (usuario.isEmpty || contrasena.isEmpty) {
      return const LoginResult(
        success: false,
        message: 'Por favor completa todos los campos',
      );
    }

    final result = await repository.login(usuario, contrasena);

    if (result.requiresMfa) {
      return result;
    }

    if (result.success && rememberMe) {
      await storageService.saveUserEmail(usuario);
      await storageService.saveUserPassword(contrasena);
      await storageService.setRememberMe(true);
    } else if (result.success) {
      await storageService.setRememberMe(false);
      await storageService.removeUserPassword();
    }

    return result;
  }

  Future<LoginResult> verificarMfa({
    required String tokenTemporal,
    required String codigo,
  }) async {
    return await repository.verificarMfa(
      tokenTemporal: tokenTemporal,
      codigo: codigo,
    );
  }

  Future<void> reenviarCodigoMfa({required String tokenTemporal}) async {
    await repository.reenviarCodigoMfa(tokenTemporal: tokenTemporal);
  }

  Future<void> recoverCredentials({required String correo}) async {
    await repository.recoverCredentials(correo: correo);
  }
}
