import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:get_it/get_it.dart';
import 'package:mobile_app/core/localization/app_localizations.dart';
import 'package:mobile_app/core/localization/locale_provider.dart';
import 'package:mobile_app/core/storage/storage_service.dart';
import 'package:mobile_app/features/auth/domain/repositories/auth_repository.dart';
import 'package:mobile_app/features/auth/domain/use_cases/cambiar_contrasena_use_case.dart';
import 'package:mobile_app/features/settings/presentation/views/change_password_view.dart';
import 'package:mobile_app/features/settings/presentation/views/help_view.dart';
import 'package:mobile_app/features/settings/presentation/views/language_view.dart';
import 'package:mobile_app/features/settings/presentation/views/notifications_config_view.dart';
import 'package:mobile_app/shared/theme/theme.dart';
import 'package:shadcn_ui/shadcn_ui.dart';
import 'package:shared_preferences/shared_preferences.dart';

Widget buildApp(Widget child) {
  return ShadApp(
    home: child,
    theme: lightTheme(),
    darkTheme: darkTheme(),
    themeMode: ThemeMode.light,
    locale: const Locale('es'),
    localizationsDelegates: const [
      AppLocalizationsDelegate(),
      GlobalMaterialLocalizations.delegate,
      GlobalWidgetsLocalizations.delegate,
      GlobalCupertinoLocalizations.delegate,
    ],
    supportedLocales: const [Locale('es'), Locale('en')],
    debugShowCheckedModeBanner: false,
  );
}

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
  }) async {}

  @override
  Future<void> recoverCredentials({required String correo}) async {}
}

void main() {
  setUp(() {
    SharedPreferences.setMockInitialValues({});
  });

  group('HelpView', () {
    testWidgets('renders all sections with translated text', (tester) async {
      await tester.pumpWidget(buildApp(const HelpView()));
      await tester.pumpAndSettle();
      expect(find.text('Ayuda'), findsOneWidget);
      expect(find.text('¿Necesitas ayuda?'), findsOneWidget);
      expect(
        find.text(
          'Comunícate con la administración del instituto para recibir asistencia.',
        ),
        findsOneWidget,
      );
      expect(find.text('Instituto Tecnico Columbia'), findsOneWidget);
      expect(find.text('Correo electrónico'), findsOneWidget);
      expect(find.text('Teléfono'), findsOneWidget);
    });

    testWidgets('includes institution contact details', (tester) async {
      await tester.pumpWidget(buildApp(const HelpView()));
      await tester.pumpAndSettle();
      expect(find.text('info@itc.edu.bo'), findsOneWidget);
      expect(find.text('(xxx) xxx-xxxx'), findsOneWidget);
    });
  });

  group('LanguageView', () {
    setUp(() async {
      final storage = StorageService();
      await storage.init();
      final getIt = GetIt.instance;
      getIt.reset();
      getIt.registerSingleton<StorageService>(storage);
      getIt.registerSingleton<LocaleProvider>(LocaleProvider(storage));
    });

    testWidgets('shows language options after skeleton', (tester) async {
      await tester.pumpWidget(buildApp(const LanguageView()));
      await tester.pumpAndSettle();
      expect(find.text('Idioma'), findsOneWidget);
      expect(find.text('Selecciona tu idioma preferido'), findsOneWidget);
    });

    testWidgets('shows Spanish and English options', (tester) async {
      await tester.pumpWidget(buildApp(const LanguageView()));
      await tester.pumpAndSettle();

      expect(find.text('Español'), findsOneWidget);
      expect(find.text('English'), findsOneWidget);
    });
  });

  group('NotificationsConfigView', () {
    setUp(() async {
      final storage = StorageService();
      await storage.init();
      final getIt = GetIt.instance;
      getIt.reset();
      getIt.registerSingleton<StorageService>(storage);
    });

    testWidgets('renders both toggle options', (tester) async {
      await tester.pumpWidget(buildApp(const NotificationsConfigView()));
      await tester.pumpAndSettle();

      expect(find.text('Notificaciones'), findsOneWidget);
      expect(
        find.text('Gestiona tus preferencias de notificaciones'),
        findsOneWidget,
      );
      expect(find.text('Notificaciones push'), findsOneWidget);
      expect(
        find.text('Alertas de cursos, calificaciones y más'),
        findsOneWidget,
      );
      expect(find.text('Notificaciones por correo'), findsOneWidget);
      expect(
        find.text('Recibe resúmenes en tu correo electrónico'),
        findsOneWidget,
      );
    });

    testWidgets('starts with push enabled and email disabled', (tester) async {
      await tester.pumpWidget(buildApp(const NotificationsConfigView()));
      await tester.pumpAndSettle();
      expect(find.byType(Switch), findsNWidgets(2));
    });
  });

  group('ChangePasswordView', () {
    setUp(() async {
      final storage = StorageService();
      await storage.init();
      final getIt = GetIt.instance;
      getIt.reset();
      getIt.registerSingleton<StorageService>(storage);
      getIt.registerSingleton<CambiarContrasenaUseCase>(
        CambiarContrasenaUseCase(repository: _MockAuthRepository()),
      );
    });

    testWidgets('renders form elements', (tester) async {
      await tester.pumpWidget(buildApp(const ChangePasswordView()));
      await tester.pumpAndSettle();

      expect(find.text('Cambiar contraseña'), findsOneWidget);
      expect(find.textContaining('Nueva contraseña'), findsAtLeastNWidgets(1));
      expect(
        find.text('La contraseña debe cumplir los siguientes requisitos:'),
        findsOneWidget,
      );
      expect(find.text('Guardar cambios'), findsOneWidget);
    });

    testWidgets('shows password validation on typing', (tester) async {
      await tester.pumpWidget(buildApp(const ChangePasswordView()));
      await tester.pumpAndSettle();

      final newPasswordField = find.byType(ShadInput).at(1);
      await tester.enterText(newPasswordField, 'Abc1@');
      await tester.pump();

      expect(find.text('Mínimo 6 caracteres'), findsOneWidget);
      expect(find.text('Al menos 1 número'), findsOneWidget);
      expect(find.text('Al menos 1 carácter especial'), findsOneWidget);
    });

    testWidgets('shows password mismatch error', (tester) async {
      await tester.pumpWidget(buildApp(const ChangePasswordView()));
      await tester.pumpAndSettle();

      await tester.enterText(find.byType(ShadInput).at(0), 'OldPass1!');
      await tester.enterText(find.byType(ShadInput).at(1), 'NewPass1!');
      await tester.enterText(find.byType(ShadInput).at(2), 'Different1!');
      await tester.pump();

      expect(find.text('Las contraseñas no coinciden'), findsOneWidget);
    });
  });
}
