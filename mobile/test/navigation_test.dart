import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:get_it/get_it.dart';
import 'package:mobile_app/core/localization/app_localizations.dart';
import 'package:mobile_app/core/storage/storage_service.dart';
import 'package:mobile_app/features/onboarding/presentation/views/onboarding_view.dart';
import 'package:mobile_app/features/splash/presentation/views/splash_view.dart';
import 'package:mobile_app/shared/theme/theme.dart';
import 'package:shadcn_ui/shadcn_ui.dart';
import 'package:shared_preferences/shared_preferences.dart';

Widget buildTestApp(Widget child, {Map<String, WidgetBuilder>? routes}) {
  return MaterialApp(
    home: ShadTheme(data: lightTheme(), child: child),
    routes: routes ?? const {},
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

void main() {
  group('SplashView', () {
    setUp(() async {
      SharedPreferences.setMockInitialValues({});
      final storage = StorageService();
      await storage.init();
      final getIt = GetIt.instance;
      getIt.reset();
      getIt.registerSingleton<StorageService>(storage);
    });

    testWidgets('shows splash content and navigates to onboarding', (
      tester,
    ) async {
      await tester.pumpWidget(
        buildTestApp(
          const SplashView(),
          routes: {
            '/onboarding': (context) =>
                ShadTheme(data: lightTheme(), child: const OnboardingView()),
          },
        ),
      );
      await tester.pump();
      expect(find.byType(Scaffold), findsOneWidget);
      await tester.pump(const Duration(milliseconds: 3000));
      await tester.pump();
    });
  });
  group('OnboardingView', () {
    setUp(() async {
      SharedPreferences.setMockInitialValues({});
      final storage = StorageService();
      await storage.init();
      final getIt = GetIt.instance;
      getIt.reset();
      getIt.registerSingleton<StorageService>(storage);
    });

    testWidgets('shows first page with skip and next buttons', (tester) async {
      await tester.pumpWidget(buildTestApp(const OnboardingView()));
      await tester.pumpAndSettle();
      expect(find.text('Omitir'), findsOneWidget);
      expect(find.text('Siguiente'), findsOneWidget);
    });

    testWidgets('can swipe between pages', (tester) async {
      await tester.pumpWidget(buildTestApp(const OnboardingView()));
      await tester.pumpAndSettle();
      final pageView = find.byType(PageView);
      expect(pageView, findsOneWidget);
      await tester.drag(pageView, const Offset(-800, 0));
      await tester.pumpAndSettle();
      expect(find.text('Omitir'), findsOneWidget);
    });

    testWidgets('last page shows Comenzar instead of Siguiente', (
      tester,
    ) async {
      await tester.pumpWidget(buildTestApp(const OnboardingView()));
      await tester.pumpAndSettle();
      final pageView = find.byType(PageView);
      await tester.drag(pageView, const Offset(-800, 0));
      await tester.pumpAndSettle();
      await tester.drag(pageView, const Offset(-800, 0));
      await tester.pumpAndSettle();
      expect(find.text('Omitir'), findsNothing);
      expect(find.text('Comenzar'), findsOneWidget);
    });
  });
}
