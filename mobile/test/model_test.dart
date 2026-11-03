import 'package:flutter_test/flutter_test.dart';
import 'package:mobile_app/features/auth/domain/repositories/auth_repository.dart';
import 'package:mobile_app/features/auth/domain/use_cases/cambiar_contrasena_use_case.dart';
import 'package:mobile_app/features/profile/domain/models/contacto_estudiante.dart';
import 'package:mobile_app/features/profile/domain/models/estudiante.dart';
import 'package:mobile_app/features/profile/domain/models/perfil_estudiante.dart';

class _MockAuthRepository extends AuthRepository {
  @override
  Future<LoginResult> login(String usuario, String contrasena) async =>
      const LoginResult(success: false, message: 'Mock');

  @override
  Future<LoginResult> verificarMfa({
    required String tokenTemporal,
    required String codigo,
  }) async => const LoginResult(success: false, message: 'Mock');

  @override
  Future<void> reenviarCodigoMfa({required String tokenTemporal}) async {}

  @override
  Future<Map<String, dynamic>> obtenerEstadoMfa() async => {
    'habilitado': false,
    'correo': '',
  };

  @override
  Future<void> enviarCodigoActivacionMfa() async {}

  @override
  Future<void> activarMfa({required String codigo}) async {}

  @override
  Future<void> desactivarMfa({required String contrasenaActual}) async {}

  @override
  Future<void> logout() async {}

  @override
  Future<void> cambiarContrasena({
    required String contrasenaActual,
    required String contrasenaNueva,
  }) async {
    if (contrasenaNueva == 'throw_error') throw Exception('Error simulado');
  }

  @override
  Future<void> recoverCredentials({required String correo}) async {}
}

void main() {
  group('Estudiante', () {
    test('creates with all required fields', () {
      const e = Estudiante(
        id: '1',
        nombre: 'Juan',
        apellido: 'Pérez',
        segundoApellido: 'García',
        correo: 'juan@itc.edu.bo',
        appUsuario: 'juan.perez',
        imagen: null,
        tipo: 'ESTUDIANTE',
      );

      expect(e.id, '1');
      expect(e.nombre, 'Juan');
      expect(e.apellido, 'Pérez');
      expect(e.segundoApellido, 'García');
      expect(e.correo, 'juan@itc.edu.bo');
      expect(e.appUsuario, 'juan.perez');
      expect(e.imagen, isNull);
      expect(e.tipo, 'ESTUDIANTE');
    });

    test('allows null optional fields', () {
      const e = Estudiante(
        id: '2',
        nombre: 'María',
        apellido: 'López',
        segundoApellido: 'Reyes',
        tipo: 'ESTUDIANTE',
      );

      expect(e.correo, isNull);
      expect(e.appUsuario, isNull);
      expect(e.imagen, isNull);
    });
  });

  group('PerfilEstudiante', () {
    test('creates with all fields', () {
      const p = PerfilEstudiante(
        id: '1',
        nombre: 'Juan',
        apellido: 'Pérez',
        segundoApellido: 'García',
        ci: '12345678',
        correo: 'juan@itc.edu.bo',
        telefono: '77712345',
        genero: 'M',
        fechaNacimiento: '1998-05-15',
        lugarNacimiento: 'La Paz',
        imagen: null,
        appUsuario: 'juanp',
      );

      expect(p.nombreCompleto, 'Juan Pérez García');
      expect(p.ci, '12345678');
      expect(p.telefono, '77712345');
      expect(p.genero, 'M');
    });

    test('nombreCompleto returns full name', () {
      const p = PerfilEstudiante(
        id: '1',
        nombre: 'Ana',
        apellido: 'Quispe',
        segundoApellido: 'Mamani',
        telefono: '77700000',
        genero: 'F',
      );

      expect(p.nombreCompleto, 'Ana Quispe Mamani');
    });

    test('allows null optional fields', () {
      const p = PerfilEstudiante(
        id: '1',
        nombre: 'Carlos',
        apellido: 'Choque',
        segundoApellido: 'Limachi',
        telefono: '77700001',
        genero: 'M',
      );

      expect(p.ci, isNull);
      expect(p.correo, isNull);
      expect(p.fechaNacimiento, isNull);
      expect(p.lugarNacimiento, isNull);
      expect(p.imagen, isNull);
      expect(p.appUsuario, isNull);
    });
  });

  group('ContactoEstudiante', () {
    test('creates with all fields', () {
      const c = ContactoEstudiante(
        id: '1',
        nombreCompleto: 'María García',
        relacion: 'Madre',
        telefono: '77712345',
      );

      expect(c.id, '1');
      expect(c.nombreCompleto, 'María García');
      expect(c.relacion, 'Madre');
      expect(c.telefono, '77712345');
    });
  });

  group('CambiarContrasenaUseCase', () {
    test('throws if current password is empty', () async {
      final useCase = CambiarContrasenaUseCase(
        repository: _MockAuthRepository(),
      );

      expect(
        () =>
            useCase.execute(contrasenaActual: '', contrasenaNueva: 'NewPass1!'),
        throwsA(
          isA<Exception>().having(
            (e) => e.toString(),
            'message',
            contains('Ingresa tu contraseña actual'),
          ),
        ),
      );
    });

    test('throws if new password is too short', () async {
      final useCase = CambiarContrasenaUseCase(
        repository: _MockAuthRepository(),
      );

      expect(
        () => useCase.execute(
          contrasenaActual: 'OldPass1!',
          contrasenaNueva: 'Ab1!',
        ),
        throwsA(
          isA<Exception>().having(
            (e) => e.toString(),
            'message',
            contains('al menos 6 caracteres'),
          ),
        ),
      );
    });

    test('throws if new password equals current password', () async {
      final useCase = CambiarContrasenaUseCase(
        repository: _MockAuthRepository(),
      );

      expect(
        () => useCase.execute(
          contrasenaActual: 'SamePass1!',
          contrasenaNueva: 'SamePass1!',
        ),
        throwsA(
          isA<Exception>().having(
            (e) => e.toString(),
            'message',
            contains('diferente'),
          ),
        ),
      );
    });

    test('succeeds with valid passwords', () async {
      final useCase = CambiarContrasenaUseCase(
        repository: _MockAuthRepository(),
      );

      await expectLater(
        useCase.execute(
          contrasenaActual: 'OldPass1!',
          contrasenaNueva: 'NewPass2@',
        ),
        completes,
      );
    });

    test('propagates repository error', () async {
      final useCase = CambiarContrasenaUseCase(
        repository: _MockAuthRepository(),
      );

      expect(
        () => useCase.execute(
          contrasenaActual: 'OldPass1!',
          contrasenaNueva: 'throw_error',
        ),
        throwsA(
          isA<Exception>().having(
            (e) => e.toString(),
            'message',
            contains('Error simulado'),
          ),
        ),
      );
    });
  });
}
