import 'package:flutter/material.dart';
import 'package:get_it/get_it.dart';
import 'package:mobile_app/core/localization/app_localizations.dart';
import 'package:mobile_app/features/estudiantes/domain/repositories/estudiante_repository.dart';
import 'package:mobile_app/shared/widgets/empty_state_widget.dart';
import 'package:mobile_app/shared/widgets/search_sort_bar.dart';
import 'package:mobile_app/shared/widgets/skeleton_widget.dart';
import 'package:shadcn_ui/shadcn_ui.dart';

class CursosView extends StatefulWidget {
  const CursosView({super.key});

  @override
  State<CursosView> createState() => _CursosViewState();
}

class _CursosViewState extends State<CursosView> {
  final _repo = GetIt.instance<EstudianteRepository>();
  final _searchCtrl = TextEditingController();
  List? _cursos;
  bool _loading = true;
  bool _isListView = false;
  bool _sortAsc = false;
  String _query = '';

  @override
  void initState() {
    super.initState();
    _searchCtrl.addListener(() => setState(() => _query = _searchCtrl.text.toLowerCase()));
    _load();
  }

  @override
  void dispose() {
    _searchCtrl.removeListener(() {});
    _searchCtrl.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    try {
      final data = await _repo.getCursos();
      if (mounted) setState(() { _cursos = data as List; _loading = false; });
    } catch (_) {
      if (mounted) setState(() { _loading = false; });
    }
  }

  List _filtered() {
    var r = _cursos!.where((c) {
      if (_query.isEmpty) return true;
      return c.nombre.toLowerCase().contains(_query) ||
          c.docente.nombreCompleto.toLowerCase().contains(_query);
    }).toList();
    r.sort((a, b) => _sortAsc
        ? a.fechaInicio.compareTo(b.fechaInicio)
        : b.fechaInicio.compareTo(a.fechaInicio));
    return r;
  }

  @override
  Widget build(BuildContext context) {
    final theme = ShadTheme.of(context);
    final l10n = AppLocalizations.of(context);

    return Scaffold(
      backgroundColor: theme.colorScheme.background,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(
          icon: Icon(LucideIcons.chevronLeft, color: theme.colorScheme.foreground),
          onPressed: () => Navigator.pop(context),
        ),
        title: Text(l10n.courses, style: TextStyle(fontSize: 20, fontWeight: FontWeight.w700, color: theme.colorScheme.foreground)),
        actions: [
          if (!_loading)
            IconButton(
              icon: Icon(_isListView ? Icons.grid_view_rounded : Icons.list_rounded, color: theme.colorScheme.mutedForeground),
              onPressed: () => setState(() => _isListView = !_isListView),
            ),
        ],
      ),
      body: _loading
          ? const CursosSkeleton()
          : _cursos == null || _cursos!.isEmpty
              ? const EmptyStateWidget(message: 'No hay cursos registrados', subtitle: 'Aún no estás inscrito en ningún curso')
              : Column(children: [
                  SearchSortBar(
                    controller: _searchCtrl,
                    sortAscending: _sortAsc,
                    onToggleSort: () => setState(() => _sortAsc = !_sortAsc),
                    hintText: 'Buscar cursos...',
                  ),
                  Expanded(
                    child: _isListView ? _buildListView(theme, _filtered()) : _buildCardView(theme, _filtered()),
                  ),
                ]),
    );
  }

  Widget _buildCardView(ShadThemeData theme, List items) {
    return ListView.builder(
      padding: const EdgeInsets.fromLTRB(20, 0, 20, 20),
      itemCount: items.length,
      itemBuilder: (context, index) {
        final c = items[index];
        final isActive = c.fechaInicio.isBefore(DateTime.now()) && (c.fechaFin == null || c.fechaFin.isAfter(DateTime.now()));
        final statusColor = isActive ? const Color(0xFF10B981) : const Color(0xFFF59E0B);
        return Container(
          margin: const EdgeInsets.only(bottom: 16),
          clipBehavior: Clip.antiAlias,
          decoration: BoxDecoration(color: theme.colorScheme.card, borderRadius: BorderRadius.circular(16), border: Border.all(color: theme.colorScheme.border)),
          child: Row(
            children: [
              Container(width: 5, height: 160, color: statusColor.withValues(alpha: 0.6)),
              Expanded(
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Row(children: [
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                        decoration: BoxDecoration(
                          color: statusColor.withValues(alpha: 0.12),
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: Row(mainAxisSize: MainAxisSize.min, children: [
                          Icon(isActive ? Icons.play_circle_filled_rounded : Icons.check_circle_rounded, size: 12, color: statusColor),
                          const SizedBox(width: 4),
                          Text(isActive ? 'En vigencia' : 'Completado',
                              style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: statusColor)),
                        ]),
                      ),
                const Spacer(),
                Text(c.gestion.nombre, style: TextStyle(fontSize: 12, color: theme.colorScheme.mutedForeground)),
              ]),
              const SizedBox(height: 12),
              Text(c.nombre, style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: theme.colorScheme.foreground)),
              const SizedBox(height: 8),
              _infoRow(theme, Icons.person_outline, c.docente.nombreCompleto),
              const SizedBox(height: 4),
              _infoRow(theme, Icons.group, 'Paralelo ${c.paralelo.codigo} - ${c.paralelo.turno}'),
              if (c.horarios.isNotEmpty)
                _infoRow(theme, Icons.access_time, '${c.horarios.first.horaInicio} - ${c.horarios.first.horaFin}'),
              if (c.horarios.isNotEmpty && c.horarios.first.aula != null)
                _infoRow(theme, Icons.meeting_room_outlined, '${c.horarios.first.aula} (${c.horarios.first.aulaCodigo})'),
              _infoRow(theme, Icons.calendar_today_rounded, _fmt(c.fechaInicio)),
              const Divider(height: 24),
              Text('Horario completo', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: theme.colorScheme.mutedForeground)),
              const SizedBox(height: 8),
              ...c.horarios.map((h) => Padding(
                padding: const EdgeInsets.only(bottom: 4),
                child: Row(children: [
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                    decoration: BoxDecoration(color: theme.colorScheme.muted.withValues(alpha: 0.3), borderRadius: BorderRadius.circular(6)),
                    child: Text(h.diaSemana.substring(0, 3), style: TextStyle(fontSize: 11, color: theme.colorScheme.foreground, fontWeight: FontWeight.w500)),
                  ),
                  const SizedBox(width: 8),
                  Text('${h.horaInicio} - ${h.horaFin}', style: TextStyle(fontSize: 13, color: theme.colorScheme.foreground)),
                  if (h.aula != null) ...[const SizedBox(width: 8), Text('· ${h.aula}', style: TextStyle(fontSize: 12, color: theme.colorScheme.mutedForeground))],
                ]),
              )),
            ]),
          ),
        ),
      ]),
    );
      },
    );
  }

  Widget _buildListView(ShadThemeData theme, List items) {
    return ListView.separated(
      padding: const EdgeInsets.fromLTRB(20, 0, 20, 20),
      itemCount: items.length,
      separatorBuilder: (_, _) => Divider(height: 1, color: theme.colorScheme.border.withValues(alpha: 0.5), indent: 16, endIndent: 16),
      itemBuilder: (context, index) {
        final c = items[index];
        final isActive = c.fechaInicio.isBefore(DateTime.now()) && (c.fechaFin == null || c.fechaFin.isAfter(DateTime.now()));
        final statusColor = isActive ? const Color(0xFF10B981) : const Color(0xFFF59E0B);
        return Container(
          color: theme.colorScheme.card,
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
          child: Row(children: [
            Container(
              width: 8, height: 8,
              decoration: BoxDecoration(shape: BoxShape.circle, color: statusColor),
            ),
            const SizedBox(width: 12),
            Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(c.nombre, style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600, color: theme.colorScheme.foreground)),
              Text('${c.docente.nombreCompleto} · Par. ${c.paralelo.codigo} · ${c.gestion.nombre}', style: TextStyle(fontSize: 12, color: theme.colorScheme.mutedForeground)),
            ])),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
              decoration: BoxDecoration(color: statusColor.withValues(alpha: 0.1), borderRadius: BorderRadius.circular(6)),
              child: Text(isActive ? 'Activo' : 'Completado', style: TextStyle(fontSize: 10, fontWeight: FontWeight.w600, color: statusColor)),
            ),
          ]),
        );
      },
    );
  }

  Widget _infoRow(ShadThemeData theme, IconData icon, String text) => Padding(
    padding: const EdgeInsets.only(bottom: 4),
    child: Row(children: [
      Icon(icon, size: 15, color: theme.colorScheme.mutedForeground),
      const SizedBox(width: 8),
      Expanded(child: Text(text, style: TextStyle(fontSize: 13, color: theme.colorScheme.mutedForeground))),
    ]),
  );

  String _fmt(DateTime d) => '${d.day.toString().padLeft(2, '0')}/${d.month.toString().padLeft(2, '0')}/${d.year}';
}
