import 'package:get_it/get_it.dart';
import 'package:mobile_app/core/localization/locale_provider.dart';
import 'package:mobile_app/core/network/dio_client.dart';
import 'package:mobile_app/core/services/push_service.dart';
import 'package:mobile_app/core/storage/storage_service.dart';
import 'package:mobile_app/features/auth/data/repositories/auth_repository_impl.dart';
import 'package:mobile_app/features/auth/data/services/auth_service.dart';
import 'package:mobile_app/features/auth/domain/repositories/auth_repository.dart';
import 'package:mobile_app/features/auth/domain/use_cases/cambiar_contrasena_use_case.dart';
import 'package:mobile_app/features/auth/domain/use_cases/login_use_case.dart';
import 'package:mobile_app/features/auth/presentation/view_models/login_view_model.dart';
import 'package:mobile_app/features/estudiantes/data/repositories/estudiante_repository_impl.dart';
import 'package:mobile_app/features/estudiantes/data/services/estudiante_service.dart';
import 'package:mobile_app/features/estudiantes/domain/repositories/estudiante_repository.dart';
import 'package:mobile_app/features/notifications/data/repositories/notificacion_repository_impl.dart';
import 'package:mobile_app/features/notifications/data/services/notificacion_service.dart';
import 'package:mobile_app/features/notifications/domain/repositories/notificacion_repository.dart';
import 'package:mobile_app/features/profile/data/repositories/perfil_repository_impl.dart';
import 'package:mobile_app/features/profile/data/services/perfil_service.dart';
import 'package:mobile_app/features/profile/domain/repositories/perfil_repository.dart';
import 'package:mobile_app/features/profile/domain/use_cases/obtener_perfil_use_case.dart';
import 'package:mobile_app/features/profile/presentation/view_models/perfil_view_model.dart';
import 'package:mobile_app/shared/theme/theme_provider.dart';

final getIt = GetIt.instance;

Future<void> setupDependencies() async {
  // Storage
  final storageService = StorageService();
  await storageService.init();
  getIt.registerSingleton<StorageService>(storageService);

  // Theme
  getIt.registerSingleton<ThemeProvider>(ThemeProvider(storageService));

  // Locale
  getIt.registerSingleton<LocaleProvider>(LocaleProvider(storageService));

  // Network
  getIt.registerSingleton<DioClient>(DioClient());

  // Services
  getIt.registerSingleton<AuthService>(AuthService());
  getIt.registerSingleton<PerfilService>(PerfilService());
  getIt.registerSingleton<EstudianteService>(EstudianteService());
  getIt.registerSingleton<NotificacionService>(NotificacionService());

  // Repositories
  getIt.registerSingleton<AuthRepository>(
    AuthRepositoryImpl(
      authService: getIt<AuthService>(),
      storageService: getIt<StorageService>(),
    ),
  );
  getIt.registerSingleton<PerfilRepository>(
    PerfilRepositoryImpl(perfilService: getIt<PerfilService>()),
  );
  getIt.registerSingleton<EstudianteRepository>(
    EstudianteRepositoryImpl(service: getIt<EstudianteService>()),
  );
  getIt.registerSingleton<NotificacionRepository>(
    NotificacionRepositoryImpl(service: getIt<NotificacionService>()),
  );

  // Use Cases
  getIt.registerSingleton<LoginUseCase>(
    LoginUseCase(
      repository: getIt<AuthRepository>(),
      storageService: getIt<StorageService>(),
    ),
  );
  getIt.registerSingleton<ObtenerPerfilUseCase>(
    ObtenerPerfilUseCase(repository: getIt<PerfilRepository>()),
  );
  getIt.registerSingleton<CambiarContrasenaUseCase>(
    CambiarContrasenaUseCase(repository: getIt<AuthRepository>()),
  );

  // ViewModels (factory to get a fresh instance per view)
  getIt.registerFactory<LoginViewModel>(
    () => LoginViewModel(
      loginUseCase: getIt<LoginUseCase>(),
      storageService: getIt<StorageService>(),
    ),
  );
  getIt.registerFactory<PerfilViewModel>(
    () => PerfilViewModel(
      obtenerPerfilUseCase: getIt<ObtenerPerfilUseCase>(),
      storageService: getIt<StorageService>(),
    ),
  );

  // Push Notification Service
  getIt.registerLazySingleton<PushNotificationService>(
    () => PushNotificationService(),
  );
}
