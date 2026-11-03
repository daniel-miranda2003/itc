import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:get_it/get_it.dart';
import 'package:mobile_app/core/localization/app_localizations.dart';
import 'package:mobile_app/core/localization/locale_provider.dart';
import 'package:mobile_app/features/asistencias/presentation/views/asistencias_view.dart';
import 'package:mobile_app/features/auth/presentation/views/login_view.dart';
import 'package:mobile_app/features/calificaciones/presentation/views/calificaciones_view.dart';
import 'package:mobile_app/features/cursos/presentation/views/cursos_view.dart';
import 'package:mobile_app/features/home/presentation/views/shell_view.dart';
import 'package:mobile_app/features/onboarding/presentation/views/onboarding_view.dart';
import 'package:mobile_app/features/profile/presentation/views/perfil_view.dart';
import 'package:mobile_app/features/rendimiento/presentation/views/rendimiento_view.dart';
import 'package:mobile_app/features/settings/presentation/views/change_password_view.dart';
import 'package:mobile_app/features/settings/presentation/views/help_view.dart';
import 'package:mobile_app/features/settings/presentation/views/language_view.dart';
import 'package:mobile_app/features/settings/presentation/views/mfa_config_view.dart';
import 'package:mobile_app/features/settings/presentation/views/notifications_config_view.dart';
import 'package:mobile_app/features/splash/presentation/views/splash_view.dart';
import 'package:mobile_app/shared/theme/theme.dart';
import 'package:mobile_app/shared/theme/theme_provider.dart';
import 'package:shadcn_ui/shadcn_ui.dart';

class App extends StatefulWidget {
  const App({super.key});

  @override
  State<App> createState() => _AppState();
}

class _AppState extends State<App> {
  final _navigatorKey = GlobalKey<NavigatorState>();

  @override
  void initState() {
    super.initState();
    GetIt.instance.registerSingleton<GlobalKey<NavigatorState>>(_navigatorKey);
  }

  @override
  Widget build(BuildContext context) {
    final themeProvider = GetIt.instance<ThemeProvider>();
    final localeProvider = GetIt.instance<LocaleProvider>();

    return ListenableBuilder(
      listenable: Listenable.merge([themeProvider, localeProvider]),
      builder: (context, _) {
        return ShadApp(
          navigatorKey: _navigatorKey,
          title: 'ITC Estudiantes',
          debugShowCheckedModeBanner: false,
          theme: lightTheme(),
          darkTheme: darkTheme(),
          themeMode: themeProvider.themeMode,
          locale: localeProvider.locale,
          localizationsDelegates: const [
            AppLocalizationsDelegate(),
            GlobalMaterialLocalizations.delegate,
            GlobalWidgetsLocalizations.delegate,
            GlobalCupertinoLocalizations.delegate,
          ],
          supportedLocales: const [
            Locale('es'),
            Locale('en'),
          ],
          initialRoute: '/splash',
          routes: {
            '/onboarding': (context) => const OnboardingView(),
            '/splash': (context) => const SplashView(),
            '/login': (context) => const LoginView(),
            '/home': (context) => const ShellView(),
            '/profile': (context) => const PerfilView(),
            '/change-password': (context) => const ChangePasswordView(),
            '/language': (context) => const LanguageView(),
            '/notifications-config': (context) => const NotificationsConfigView(),
            '/help': (context) => const HelpView(),
            '/mfa-config': (context) => const MfaConfigView(),
            '/cursos': (context) => const CursosView(),
            '/calificaciones': (context) => const CalificacionesView(),
            '/asistencias': (context) => const AsistenciasView(),
            '/rendimiento': (context) => const RendimientoView(),
          },
        );
      },
    );
  }
}
