import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:get_it/get_it.dart';
import 'package:mobile_app/core/localization/app_localizations.dart';
import 'package:mobile_app/core/storage/storage_service.dart';
import 'package:mobile_app/features/auth/domain/repositories/auth_repository.dart';
import 'package:mobile_app/features/auth/domain/use_cases/login_use_case.dart';
import 'package:mobile_app/features/auth/presentation/view_models/login_view_model.dart';
import 'package:mobile_app/features/auth/presentation/views/login_view.dart';
import 'package:mobile_app/shared/theme/theme.dart';
import 'package:shadcn_ui/shadcn_ui.dart';
import 'package:shared_preferences/shared_preferences.dart';

class _MockAuthRepository extends AuthRepository {
  @override
  Future<LoginResult> login(String usuario, String contrasena) async {
    return const LoginResult(success: false, message: 'Mock');
  }

  @override
  Future<LoginResult> verificarMfa({
    required String tokenTemporal,
    required String codigo,
  }) async {
    return const LoginResult(success: false, message: 'Mock');
  }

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
  late _MockAuthRepository mockAuthRepo;
  late StorageService storageService;
  late LoginUseCase loginUseCase;
  late LoginViewModel loginViewModel;

  setUp(() async {
    SharedPreferences.setMockInitialValues({});
    storageService = StorageService();
    await storageService.init();
    final getIt = GetIt.instance;
    getIt.reset();
    getIt.registerSingleton<StorageService>(storageService);
    mockAuthRepo = _MockAuthRepository();
    loginUseCase = LoginUseCase(
      repository: mockAuthRepo,
      storageService: storageService,
    );
    getIt.registerSingleton<LoginUseCase>(loginUseCase);

    loginViewModel = LoginViewModel(
      loginUseCase: loginUseCase,
      storageService: storageService,
    );
    getIt.registerFactory<LoginViewModel>(() => loginViewModel);
  });

  testWidgets('Login page renders correctly', (WidgetTester tester) async {
    await tester.pumpWidget(
      ShadApp(
        home: const LoginView(),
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
      ),
    );

    await tester.pumpAndSettle();
    expect(find.text('Bienvenido/a'), findsOneWidget);
    expect(find.text('Inicia sesión para continuar'), findsOneWidget);
    expect(find.text('Usuario'), findsOneWidget);
    expect(find.text('Contraseña'), findsOneWidget);
    expect(find.text('Ingresa tu usuario'), findsOneWidget);
    expect(find.text('Ingresa tu contraseña'), findsOneWidget);
    expect(find.text('Recuérdame'), findsOneWidget);
    expect(find.text('¿Olvidaste tus credenciales?'), findsOneWidget);
    expect(find.text('Iniciar Sesión'), findsOneWidget);
  });
}
