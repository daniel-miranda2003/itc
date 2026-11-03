import 'package:dio/dio.dart';
import 'package:mobile_app/core/storage/storage_service.dart';
import 'package:mobile_app/features/auth/data/services/auth_service.dart';
import 'package:mobile_app/features/auth/domain/repositories/auth_repository.dart';
import 'package:mobile_app/features/estudiantes/data/models/estudiante_data_model.dart';
import 'package:mobile_app/features/profile/domain/models/estudiante.dart';

class AuthRepositoryImpl implements AuthRepository {
  final AuthService authService;
  final StorageService storageService;

  AuthRepositoryImpl({
    required this.authService,
    required this.storageService,
  });

  @override
  Future<LoginResult> login(String usuario, String contrasena) async {
    try {
      final json = await authService.loginEstudiante(
        appUsuario: usuario,
        contrasena: contrasena,
      );

      final data = json['data'] as Map<String, dynamic>?;
      if (data == null) {
        return const LoginResult(
          success: false,
          message: 'Error al procesar la respuesta del servidor',
        );
      }

      if (data['requiereMfa'] == true) {
        return LoginResult(
          success: true,
          requiresMfa: true,
          tokenTemporal: data['tokenTemporal'] as String?,
          correoParcial: (data['usuario'] as Map<String, dynamic>?)?['correo'] as String?,
        );
      }

      final accessToken = data['accessToken'] as String?;
      final refreshToken = data['refreshToken'] as String?;
      if (accessToken == null || refreshToken == null) {
        return const LoginResult(
          success: false,
          message: 'Error al procesar la respuesta del servidor',
        );
      }
      await storageService.saveTokens(
        accessToken: accessToken,
        refreshToken: refreshToken,
      );

      final estudianteData = EstudianteDataModel.fromJson(data);
      await storageService.saveStudentData(
        id: estudianteData.id,
        nombre: estudianteData.nombre,
        apellido: estudianteData.apellido,
        segundoApellido: estudianteData.segundoApellido,
        correo: estudianteData.correo,
        imagen: estudianteData.imagen,
        appUsuario: estudianteData.appUsuario,
      );

      final estudiante = Estudiante(
        id: estudianteData.id,
        nombre: estudianteData.nombre,
        apellido: estudianteData.apellido,
        segundoApellido: estudianteData.segundoApellido,
        correo: estudianteData.correo,
        appUsuario: estudianteData.appUsuario,
        imagen: estudianteData.imagen,
        tipo: estudianteData.tipo,
      );

      return LoginResult(success: true, estudiante: estudiante);
    } on DioException catch (e) {
      return LoginResult(success: false, message: _handleDioError(e));
    } catch (e) {
      return const LoginResult(
        success: false,
        message: 'Error inesperado. Intenta de nuevo.',
      );
    }
  }

  @override
  Future<LoginResult> verificarMfa({
    required String tokenTemporal,
    required String codigo,
  }) async {
    try {
      final json = await authService.verificarMfa(
        tokenTemporal: tokenTemporal,
        codigo: codigo,
      );

      final data = json['data'] as Map<String, dynamic>?;
      if (data == null) {
        return const LoginResult(
          success: false,
          message: 'Error al procesar la respuesta del servidor',
        );
      }

      final accessToken = data['accessToken'] as String?;
      final refreshToken = data['refreshToken'] as String?;
      if (accessToken == null || refreshToken == null) {
        return const LoginResult(
          success: false,
          message: 'Error al procesar la respuesta del servidor',
        );
      }
      await storageService.saveTokens(
        accessToken: accessToken,
        refreshToken: refreshToken,
      );

      final estudianteData = EstudianteDataModel.fromJson(data);
      await storageService.saveStudentData(
        id: estudianteData.id,
        nombre: estudianteData.nombre,
        apellido: estudianteData.apellido,
        segundoApellido: estudianteData.segundoApellido,
        correo: estudianteData.correo,
        imagen: estudianteData.imagen,
        appUsuario: estudianteData.appUsuario,
      );

      final estudiante = Estudiante(
        id: estudianteData.id,
        nombre: estudianteData.nombre,
        apellido: estudianteData.apellido,
        segundoApellido: estudianteData.segundoApellido,
        correo: estudianteData.correo,
        appUsuario: estudianteData.appUsuario,
        imagen: estudianteData.imagen,
        tipo: estudianteData.tipo,
      );

      return LoginResult(success: true, estudiante: estudiante);
    } on DioException catch (e) {
      return LoginResult(success: false, message: _handleDioError(e));
    } catch (e) {
      return const LoginResult(
        success: false,
        message: 'Error inesperado. Intenta de nuevo.',
      );
    }
  }

  @override
  Future<void> reenviarCodigoMfa({required String tokenTemporal}) async {
    try {
      await authService.reenviarCodigoMfa(tokenTemporal: tokenTemporal);
    } on DioException catch (e) {
      throw Exception(_handleDioError(e));
    } catch (e) {
      throw Exception('Error inesperado. Intenta de nuevo.');
    }
  }

  @override
  Future<Map<String, dynamic>> obtenerEstadoMfa() async {
    try {
      final json = await authService.obtenerEstadoMfa();
      return (json['data'] as Map<String, dynamic>?) ?? {};
    } on DioException catch (e) {
      throw Exception(_handleDioError(e));
    } catch (e) {
      throw Exception('Error inesperado. Intenta de nuevo.');
    }
  }

  @override
  Future<void> enviarCodigoActivacionMfa() async {
    try {
      await authService.enviarCodigoActivacionMfa();
    } on DioException catch (e) {
      throw Exception(_handleDioError(e));
    } catch (e) {
      throw Exception('Error inesperado. Intenta de nuevo.');
    }
  }

  @override
  Future<void> activarMfa({required String codigo}) async {
    try {
      await authService.activarMfa(codigo: codigo);
    } on DioException catch (e) {
      throw Exception(_handleDioError(e));
    } catch (e) {
      throw Exception('Error inesperado. Intenta de nuevo.');
    }
  }

  @override
  Future<void> desactivarMfa({required String contrasenaActual}) async {
    try {
      await authService.desactivarMfa(contrasenaActual: contrasenaActual);
    } on DioException catch (e) {
      throw Exception(_handleDioError(e));
    } catch (e) {
      throw Exception('Error inesperado. Intenta de nuevo.');
    }
  }

  @override
  Future<void> logout() async {
    try {
      await authService.logout();
    } catch (_) {}
    await storageService.clearTokens();
    await storageService.clearStudentData();
  }

  @override
  Future<void> cambiarContrasena({
    required String contrasenaActual,
    required String contrasenaNueva,
  }) async {
    try {
      await authService.cambiarContrasena(
        contrasenaActual: contrasenaActual,
        contrasenaNueva: contrasenaNueva,
      );
    } on DioException catch (e) {
      throw Exception(_handleDioError(e));
    } catch (e) {
      throw Exception('Error inesperado. Intenta de nuevo.');
    }
  }

  @override
  Future<void> recoverCredentials({required String correo}) async {
    try {
      await authService.recuperarCredenciales(correo: correo);
    } on DioException catch (e) {
      throw Exception(_handleDioError(e));
    } catch (e) {
      throw Exception('Error inesperado. Intenta de nuevo.');
    }
  }

  String _handleDioError(DioException e) {
    switch (e.type) {
      case DioExceptionType.connectionTimeout:
      case DioExceptionType.sendTimeout:
      case DioExceptionType.receiveTimeout:
        return 'Tiempo de conexión agotado. Verifica tu conexión a internet.';
      case DioExceptionType.connectionError:
        return 'No se pudo conectar al servidor. Intenta de nuevo.';
      case DioExceptionType.badResponse:
        return _handleBadResponse(e.response);
      case DioExceptionType.cancel:
        return 'Solicitud cancelada.';
      default:
        return 'Error de conexión. Intenta de nuevo.';
    }
  }

  String _handleBadResponse(Response? response) {
    if (response == null) return 'Error inesperado.';

    final data = response.data;
    if (data is Map<String, dynamic>) {
      final message = data['message'] as String?;
      if (message != null) return message;
    }

    switch (response.statusCode) {
      case 400:
        return 'Datos inválidos. Verifica tu información.';
      case 401:
        return 'Credenciales incorrectas. Intenta de nuevo.';
      case 403:
        return 'Tu cuenta no tiene acceso a la app.';
      case 404:
        return 'Usuario no encontrado.';
      case 500:
        return 'Error del servidor. Intenta más tarde.';
      default:
        return 'Error inesperado (${response.statusCode}).';
    }
  }
}
