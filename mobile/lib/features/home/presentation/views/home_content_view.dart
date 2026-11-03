import 'dart:async';
import 'package:auto_size_text/auto_size_text.dart';
import 'package:flutter/material.dart';
import 'package:get_it/get_it.dart';
import 'package:mobile_app/core/localization/app_localizations.dart';
import 'package:mobile_app/core/storage/storage_service.dart';
import 'package:mobile_app/features/estudiantes/domain/repositories/estudiante_repository.dart';
import 'package:mobile_app/shared/widgets/empty_state_widget.dart';
import 'package:shadcn_ui/shadcn_ui.dart';

class HomeContentView extends StatefulWidget {
  const HomeContentView({super.key});

  @override
  State<HomeContentView> createState() => _HomeContentViewState();
}

class _HomeContentViewState extends State<HomeContentView> {
  final _repo = GetIt.instance<EstudianteRepository>();
  dynamic _horarioHoy;
  bool _loadingSchedule = true;
  Timer? _timer;
  DateTime _now = DateTime.now();

  @override
  void initState() {
    super.initState();
    _loadSchedule();
    _timer = Timer.periodic(const Duration(seconds: 1), (_) {
      if (mounted) setState(() => _now = DateTime.now());
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  Future<void> _loadSchedule() async {
    try {
      final data = await _repo.getHorarioHoy();
      if (mounted) setState(() { _horarioHoy = data; _loadingSchedule = false; });
    } catch (_) {
      if (mounted) setState(() { _loadingSchedule = false; });
    }
  }

  String _greeting(AppLocalizations l10n) {
    final hour = DateTime.now().hour;
    if (hour < 12) return l10n.greetingMorning;
    if (hour < 18) return l10n.greetingAfternoon;
    return l10n.greetingEvening;
  }

  @override
  Widget build(BuildContext context) {
    final theme = ShadTheme.of(context);
    final l10n = AppLocalizations.of(context);
    final storage = GetIt.instance<StorageService>();
    final student = storage.getStudentData();

    final nombre = student['nombre'] ?? '';
    final apellido = student['apellido'] ?? '';
    final imagen = student['imagen'];
    final iniciales = '${nombre.isNotEmpty ? nombre[0] : ''}${apellido.isNotEmpty ? apellido[0] : ''}'.toUpperCase();

    return SafeArea(
      child: SingleChildScrollView(
        padding: const EdgeInsets.fromLTRB(20, 20, 20, 100),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            _buildWelcomeHeader(theme, l10n, nombre, iniciales, imagen),
            const SizedBox(height: 28),
            _buildSchedule(theme, l10n),
            const SizedBox(height: 28),
            _buildQuickActions(theme, l10n, context),
          ],
        ),
      ),
    );
  }

  Widget _buildWelcomeHeader(ShadThemeData theme, AppLocalizations l10n, String nombre, String iniciales, String? imagen) {
    final months = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
    final days = ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
    final dateStr = '${days[_now.weekday - 1]}, ${_now.day} de ${months[_now.month - 1]} de ${_now.year}';
    final timeStr = '${_now.hour.toString().padLeft(2, '0')}:${_now.minute.toString().padLeft(2, '0')}:${_now.second.toString().padLeft(2, '0')}';
    return Row(
      children: [
        _buildAvatar(theme, imagen, iniciales),
        const SizedBox(width: 16),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(_greeting(l10n), style: TextStyle(fontSize: 15, color: theme.colorScheme.mutedForeground)),
              const SizedBox(height: 2),
              AutoSizeText(
                nombre.isNotEmpty ? nombre : l10n.studentFallback,
                style: theme.textTheme.h2.copyWith(color: theme.colorScheme.foreground, fontWeight: FontWeight.w700),
                maxLines: 1,
                minFontSize: 20,
              ),
              const SizedBox(height: 6),
              Row(
                children: [
                  Icon(Icons.calendar_today_rounded, size: 13, color: theme.colorScheme.mutedForeground),
                  const SizedBox(width: 4),
                  Text(dateStr, style: TextStyle(fontSize: 12, color: theme.colorScheme.mutedForeground)),
                  const SizedBox(width: 14),
                  Icon(Icons.access_time_rounded, size: 13, color: theme.colorScheme.mutedForeground),
                  const SizedBox(width: 4),
                  Text(timeStr, style: TextStyle(fontSize: 12, color: theme.colorScheme.mutedForeground, fontWeight: FontWeight.w600)),
                ],
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildAvatar(ShadThemeData theme, String? imagen, String iniciales) {
    if (imagen != null && imagen.isNotEmpty) {
      return CircleAvatar(
        radius: 28,
        backgroundColor: theme.colorScheme.muted,
        backgroundImage: NetworkImage(imagen),
      );
    }
    return Container(
      width: 56, height: 56,
      decoration: BoxDecoration(color: theme.colorScheme.primary, shape: BoxShape.circle),
      child: Center(child: Text(iniciales, style: TextStyle(fontSize: 20, fontWeight: FontWeight.w700, color: theme.colorScheme.primaryForeground))),
    );
  }

  Widget _buildQuickActions(ShadThemeData theme, AppLocalizations l10n, BuildContext context) {
    final actions = [
      (Icons.school_rounded, l10n.courses, const Color(0xFF2563EB), '/cursos'),
      (Icons.grade_rounded, l10n.grades, const Color(0xFF8B5CF6), '/calificaciones'),
      (Icons.fact_check_rounded, l10n.attendance, const Color(0xFF06B6D4), '/asistencias'),
      (Icons.analytics_rounded, l10n.performance, const Color(0xFF10B981), '/rendimiento'),
    ];

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(l10n.quickActions, style: theme.textTheme.h3.copyWith(color: theme.colorScheme.foreground)),
        const SizedBox(height: 16),
        GridView.builder(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(crossAxisCount: 2, mainAxisSpacing: 12, crossAxisSpacing: 12, childAspectRatio: 1.6),
          itemCount: actions.length,
          itemBuilder: (context, index) {
            final (icon, label, color, route) = actions[index];
            return GestureDetector(
              onTap: () => Navigator.pushNamed(context, route),
              child: _buildActionCard(theme, icon: icon, label: label, color: color),
            );
          },
        ),
      ],
    );
  }

  Widget _buildActionCard(ShadThemeData theme, {required IconData icon, required String label, required Color color}) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(color: theme.colorScheme.card, borderRadius: BorderRadius.circular(16), border: Border.all(color: theme.colorScheme.border)),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Container(
            width: 44, height: 44,
            decoration: BoxDecoration(color: color.withValues(alpha: 0.12), borderRadius: BorderRadius.circular(12)),
            child: Icon(icon, color: color, size: 22),
          ),
          const SizedBox(height: 10),
          Text(label, style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: theme.colorScheme.foreground)),
        ],
      ),
    );
  }

  Widget _buildSchedule(ShadThemeData theme, AppLocalizations l10n) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(l10n.schedule, style: theme.textTheme.h3.copyWith(color: theme.colorScheme.foreground)),
        const SizedBox(height: 4),
        Text(l10n.monthName(_now.month), style: TextStyle(fontSize: 14, color: theme.colorScheme.mutedForeground)),
        const SizedBox(height: 16),
        _buildDayRow(theme, l10n, _now),
        const SizedBox(height: 12),
        _loadingSchedule
            ? Container(
                width: double.infinity,
                padding: const EdgeInsets.symmetric(vertical: 14, horizontal: 16),
                decoration: BoxDecoration(color: theme.colorScheme.muted.withValues(alpha: 0.3), borderRadius: BorderRadius.circular(12)),
                child: Row(
                  children: [
                    SizedBox(width: 16, height: 16, child: CircularProgressIndicator(strokeWidth: 2, color: theme.colorScheme.mutedForeground)),
                    const SizedBox(width: 8),
                    Text('Cargando horario...', style: TextStyle(fontSize: 13, color: theme.colorScheme.mutedForeground)),
                  ],
                ),
              )
            : _buildClassList(theme, l10n),
      ],
    );
  }

  Widget _buildDayRow(ShadThemeData theme, AppLocalizations l10n, DateTime now) {
    final days = List.generate(5, (i) => now.add(Duration(days: i - 2)));
    return Row(
      mainAxisAlignment: MainAxisAlignment.center,
      children: days.map((day) {
        final isToday = day.day == now.day && day.month == now.month && day.year == now.year;
        return Padding(
          padding: const EdgeInsets.symmetric(horizontal: 4),
          child: Container(
            width: 64, height: 80,
            decoration: BoxDecoration(
              color: isToday ? theme.colorScheme.primary : theme.colorScheme.card,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: isToday ? Colors.transparent : theme.colorScheme.border),
              boxShadow: isToday ? [BoxShadow(color: theme.colorScheme.primary.withValues(alpha: 0.25), blurRadius: 12, offset: const Offset(0, 4))] : null,
            ),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Text(l10n.dayAbbreviation(day.weekday), style: TextStyle(fontSize: 12, fontWeight: FontWeight.w500, color: isToday ? theme.colorScheme.primaryForeground.withValues(alpha: 0.7) : theme.colorScheme.mutedForeground)),
                const SizedBox(height: 8),
                Text('${day.day}', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w700, color: isToday ? theme.colorScheme.primaryForeground : theme.colorScheme.foreground)),
              ],
            ),
          ),
        );
      }).toList(),
    );
  }

  Widget _buildClassList(ShadThemeData theme, AppLocalizations l10n) {
    final horarios = _horarioHoy?.horarios as List?;

    if (horarios == null || horarios.isEmpty) {
      return const SizedBox(
        height: 180,
        child: EmptyStateWidget(
          message: 'Sin clases hoy',
          subtitle: 'Hoy no tienes clases programadas',
          height: 100,
        ),
      );
    }

    return Column(
      children: horarios.map((h) => Container(
        margin: const EdgeInsets.only(bottom: 8),
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(color: theme.colorScheme.card, borderRadius: BorderRadius.circular(14), border: Border.all(color: theme.colorScheme.border)),
        child: Row(
          children: [
            Container(
              width: 4, height: 48,
              decoration: BoxDecoration(
                color: theme.colorScheme.primary,
                borderRadius: BorderRadius.circular(2),
              ),
            ),
            const SizedBox(width: 14),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(h.curso, style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600, color: theme.colorScheme.foreground)),
                  const SizedBox(height: 2),
                  Text('${h.horaInicio} - ${h.horaFin}${h.aula != null ? ' · ${h.aula}' : ''}', style: TextStyle(fontSize: 12, color: theme.colorScheme.mutedForeground)),
                ],
              ),
            ),
            Column(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                Text('${h.docente.nombre} ${h.docente.apellido}', style: TextStyle(fontSize: 11, color: theme.colorScheme.mutedForeground)),
                Text('Par. ${h.paralelo}', style: TextStyle(fontSize: 11, color: theme.colorScheme.mutedForeground)),
              ],
            ),
          ],
        ),
      )).toList(),
    );
  }
}
