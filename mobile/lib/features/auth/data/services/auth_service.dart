import 'package:dio/dio.dart';
import 'package:mobile_app/core/network/dio_client.dart';
import 'package:get_it/get_it.dart';

class AuthService {
  final Dio _dio = GetIt.instance<DioClient>().dio;

  Future<dynamic> loginEstudiante({
    required String appUsuario,
    required String contrasena,
  }) async {
    final response = await _dio.post(
      '/mobile/estudiantes/iniciar-sesion',
      data: {
        'appUsuario': appUsuario,
        'contrasena': contrasena,
      },
    );
    return response.data;
  }

  Future<Map<String, dynamic>> verificarMfa({
    required String tokenTemporal,
    required String codigo,
  }) async {
    final response = await _dio.post(
      '/mobile/estudiantes/mfa/verificar',
      data: {
        'tokenTemporal': tokenTemporal,
        'codigo': codigo,
      },
    );
    return response.data as Map<String, dynamic>;
  }

  Future<void> reenviarCodigoMfa({required String tokenTemporal}) async {
    await _dio.post(
      '/mobile/estudiantes/mfa/reenviar',
      data: {'tokenTemporal': tokenTemporal},
    );
  }

  Future<Map<String, dynamic>> obtenerEstadoMfa() async {
    final response = await _dio.get('/mobile/estudiantes/mfa/estado');
    return response.data as Map<String, dynamic>;
  }

  Future<void> enviarCodigoActivacionMfa() async {
    await _dio.post('/mobile/estudiantes/mfa/enviar-codigo-activacion');
  }

  Future<void> activarMfa({required String codigo}) async {
    await _dio.post(
      '/mobile/estudiantes/mfa/activar',
      data: {'codigo': codigo},
    );
  }

  Future<void> desactivarMfa({required String contrasenaActual}) async {
    await _dio.post(
      '/mobile/estudiantes/mfa/desactivar',
      data: {'contrasenaActual': contrasenaActual},
    );
  }

  Future<void> logout() async {
    await _dio.post('/mobile/estudiantes/cerrar-sesion');
  }

  Future<Map<String, dynamic>> refresh({required String refreshToken}) async {
    final response = await _dio.post(
      '/mobile/estudiantes/actualizar-token',
      data: {'refreshToken': refreshToken},
    );
    return response.data as Map<String, dynamic>;
  }

  Future<void> cambiarContrasena({
    required String contrasenaActual,
    required String contrasenaNueva,
  }) async {
    await _dio.post(
      '/mobile/estudiantes/cambiar-contrasena',
      data: {
        'contrasenaActual': contrasenaActual,
        'contrasenaNueva': contrasenaNueva,
      },
    );
  }

  Future<void> recuperarCredenciales({required String correo}) async {
    await _dio.post(
      '/mobile/estudiantes/recuperar-credenciales',
      data: {'correo': correo},
    );
  }
}
