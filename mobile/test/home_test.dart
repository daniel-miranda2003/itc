import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:get_it/get_it.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:shadcn_ui/shadcn_ui.dart';
import 'package:mobile_app/core/localization/app_localizations.dart';
import 'package:mobile_app/core/storage/storage_service.dart';
import 'package:mobile_app/features/asistencias/data/models/asistencia_response_model.dart';
import 'package:mobile_app/features/calificaciones/data/models/calificacion_response_model.dart';
import 'package:mobile_app/features/cursos/data/models/curso_response_model.dart';
import 'package:mobile_app/features/estudiantes/data/models/horario_hoy_response_model.dart';
import 'package:mobile_app/features/estudiantes/domain/repositories/estudiante_repository.dart';
import 'package:mobile_app/features/home/presentation/views/home_content_view.dart';
import 'package:mobile_app/features/rendimiento/data/models/rendimiento_response_model.dart';
import 'package:mobile_app/shared/theme/theme.dart';

class _MockEstudianteRepository extends EstudianteRepository {
  final HorarioHoyResponseModel? horarioData;

  _MockEstudianteRepository({this.horarioData});

  @override
  Future<HorarioHoyResponseModel> getHorarioHoy() async {
    if (horarioData == null) throw Exception('No data');
    return horarioData!;
  }

  @override
  Future<List<CursoResponseModel>> getCursos() async =>
      throw UnimplementedError();

  @override
  Future<List<CalificacionesGroupModel>> getCalificaciones() async =>
      throw UnimplementedError();

  @override
  Future<List<AsistenciasGroupModel>> getAsistencias() async =>
      throw UnimplementedError();

  @override
  Future<RendimientoResponseModel> getRendimiento() async =>
      throw UnimplementedError();

  @override
  Future<void> registrarTokenFcm(String token) async {}
}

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

void main() {
  group('HomeContentView', () {
    setUp(() async {
      SharedPreferences.setMockInitialValues({});
      final storage = StorageService();
      await storage.init();
      final getIt = GetIt.instance;
      getIt.reset();
      getIt.registerSingleton<StorageService>(storage);
    });

    testWidgets('shows greeting and quick actions with empty schedule', (
      tester,
    ) async {
      final getIt = GetIt.instance;
      getIt.registerSingleton<EstudianteRepository>(
        _MockEstudianteRepository(),
      );

      await tester.pumpWidget(buildApp(const HomeContentView()));
      await tester.pump();
      await tester.pump(
        const Duration(milliseconds: 100),
      );
      await tester.pump();

      expect(find.byType(HomeContentView), findsOneWidget);
      expect(find.text('Cursos'), findsOneWidget);
      expect(find.text('Calificaciones'), findsOneWidget);
      expect(find.text('Asistencias'), findsOneWidget);
      expect(find.text('Rendimiento'), findsOneWidget);
      expect(find.text('Sin clases hoy'), findsOneWidget);
      expect(find.text('Hoy no tienes clases programadas'), findsOneWidget);
    });

    testWidgets('shows schedule when data is available', (tester) async {
      final getIt = GetIt.instance;
      final horario = HorarioHoyResponseModel(
        diaSemana: 'Lunes',
        fecha: DateTime(2026, 7, 5),
        horarios: [
          HorarioHoyItemModel(
            curso: 'Matemáticas',
            paralelo: 'A',
            turno: 'Mañana',
            horaInicio: '08:00',
            horaFin: '09:30',
            aula: '101',
            aulaCodigo: 'A101',
            docente: DocenteShortModel(nombre: 'Carlos', apellido: 'Mendoza'),
          ),
        ],
      );

      getIt.registerSingleton<EstudianteRepository>(
        _MockEstudianteRepository(horarioData: horario),
      );

      await tester.pumpWidget(buildApp(const HomeContentView()));
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 100));
      await tester.pump();

      expect(find.text('Matemáticas'), findsOneWidget);
      expect(find.text('Carlos Mendoza'), findsOneWidget);
      expect(find.textContaining('08:00'), findsOneWidget);
      expect(find.text('Par. A'), findsOneWidget);
    });
  });
}
