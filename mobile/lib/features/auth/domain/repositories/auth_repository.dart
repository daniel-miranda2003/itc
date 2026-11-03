import 'package:mobile_app/features/profile/domain/models/estudiante.dart';

abstract class AuthRepository {
  Future<LoginResult> login(String usuario, String contrasena);
  Future<LoginResult> verificarMfa({
    required String tokenTemporal,
    required String codigo,
  });
  Future<void> reenviarCodigoMfa({required String tokenTemporal});
  Future<Map<String, dynamic>> obtenerEstadoMfa();
  Future<void> enviarCodigoActivacionMfa();
  Future<void> activarMfa({required String codigo});
  Future<void> desactivarMfa({required String contrasenaActual});
  Future<void> logout();
  Future<void> cambiarContrasena({
    required String contrasenaActual,
    required String contrasenaNueva,
  });
  Future<void> recoverCredentials({required String correo});
}

class LoginResult {
  final bool success;
  final String? message;
  final Estudiante? estudiante;
  final bool requiresMfa;
  final String? tokenTemporal;
  final String? correoParcial;

  const LoginResult({
    required this.success,
    this.message,
    this.estudiante,
    this.requiresMfa = false,
    this.tokenTemporal,
    this.correoParcial,
  });
}
