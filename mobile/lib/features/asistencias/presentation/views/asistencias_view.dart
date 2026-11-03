import 'package:flutter/material.dart';
import 'package:get_it/get_it.dart';
import 'package:mobile_app/core/localization/app_localizations.dart';
import 'package:mobile_app/features/asistencias/presentation/views/asistencia_detalle_view.dart';
import 'package:mobile_app/features/estudiantes/domain/repositories/estudiante_repository.dart';
import 'package:mobile_app/shared/widgets/empty_state_widget.dart';
import 'package:mobile_app/shared/widgets/search_sort_bar.dart';
import 'package:mobile_app/shared/widgets/skeleton_widget.dart';
import 'package:shadcn_ui/shadcn_ui.dart';

class AsistenciasView extends StatefulWidget {
  const AsistenciasView({super.key});

  @override
  State<AsistenciasView> createState() => _AsistenciasViewState();
}

class _AsistenciasViewState extends State<AsistenciasView> {
  final _repo = GetIt.instance<EstudianteRepository>();
  final _searchCtrl = TextEditingController();
  List? _groups;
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
      final data = await _repo.getAsistencias();
      if (mounted) setState(() { _groups = data as List; _loading = false; });
    } catch (_) {
      if (mounted) setState(() { _loading = false; });
    }
  }

  List _filtered() {
    var r = _groups!.where((g) {
      if (_query.isEmpty) return true;
      return g.curso.nombre.toLowerCase().contains(_query);
    }).toList();
    r.sort((a, b) {
      final da = a.registros.isNotEmpty ? a.registros.first.fecha : DateTime(2000);
      final db = b.registros.isNotEmpty ? b.registros.first.fecha : DateTime(2000);
      return _sortAsc ? da.compareTo(db) : db.compareTo(da);
    });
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
        title: Text(l10n.attendance, style: TextStyle(fontSize: 20, fontWeight: FontWeight.w700, color: theme.colorScheme.foreground)),
        actions: [
          if (!_loading)
            IconButton(
              icon: Icon(_isListView ? Icons.grid_view_rounded : Icons.list_rounded, color: theme.colorScheme.mutedForeground),
              onPressed: () => setState(() => _isListView = !_isListView),
            ),
        ],
      ),
      body: _loading
          ? const AsistenciasSkeleton()
          : _groups == null || _groups!.isEmpty
              ? const EmptyStateWidget(message: 'No hay registros de asistencia', subtitle: 'Aún no hay datos de asistencia disponibles')
              : Column(children: [
                  SearchSortBar(
                    controller: _searchCtrl,
                    sortAscending: _sortAsc,
                    onToggleSort: () => setState(() => _sortAsc = !_sortAsc),
                    hintText: 'Buscar por curso...',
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
        final g = items[index];
        final pct = g.total > 0 ? (g.presente / g.total * 100).round() : 0;
        final sorted = [...g.registros];
        sorted.sort((a, b) => _sortAsc ? a.fecha.compareTo(b.fecha) : b.fecha.compareTo(a.fecha));
        return Container(
          margin: const EdgeInsets.only(bottom: 16),
          decoration: BoxDecoration(color: theme.colorScheme.card, borderRadius: BorderRadius.circular(16), border: Border.all(color: theme.colorScheme.border)),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                borderRadius: const BorderRadius.vertical(top: Radius.circular(16)),
                gradient: LinearGradient(colors: [const Color(0xFF10B981).withValues(alpha: 0.08), Colors.transparent]),
              ),
              child: Row(children: [
                Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(g.curso.nombre, style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: theme.colorScheme.foreground)),
                  const SizedBox(height: 4),
                  Text('${g.paralelo} · ${g.gestion.nombre}', style: TextStyle(fontSize: 12, color: theme.colorScheme.mutedForeground)),
                ])),
                Column(crossAxisAlignment: CrossAxisAlignment.end, children: [
                  Text('$pct%', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w700, color: pct >= 80 ? const Color(0xFF10B981) : pct >= 60 ? const Color(0xFFF59E0B) : const Color(0xFFEF4444))),
                  Text('${g.presente}/${g.total}', style: TextStyle(fontSize: 11, color: theme.colorScheme.mutedForeground)),
                ]),
              ]),
            ),
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: ClipRRect(
                borderRadius: BorderRadius.circular(20),
                child: LinearProgressIndicator(
                  value: g.total > 0 ? g.presente / g.total : 0,
                  minHeight: 8,
                  backgroundColor: theme.colorScheme.muted,
                  valueColor: AlwaysStoppedAnimation(pct >= 80 ? const Color(0xFF10B981) : pct >= 60 ? const Color(0xFFF59E0B) : const Color(0xFFEF4444)),
                ),
              ),
            ),
            const SizedBox(height: 8),
            Row(mainAxisAlignment: MainAxisAlignment.spaceEvenly, children: [
              _stat(theme, 'P', g.presente.toString(), const Color(0xFF10B981)),
              _stat(theme, 'T', g.tarde.toString(), const Color(0xFFF59E0B)),
              _stat(theme, 'A', g.ausente.toString(), const Color(0xFFEF4444)),
              _stat(theme, 'L', g.licencia.toString(), const Color(0xFF06B6D4)),
            ]),
            if (g.registros.length > 5) ...[
              Padding(padding: const EdgeInsets.symmetric(horizontal: 16), child: Divider(color: theme.colorScheme.border.withValues(alpha: 0.5))),
              Align(
                alignment: Alignment.centerRight,
                child: TextButton.icon(
                  onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => AsistenciaDetalleView(grupo: g))),
                  icon: Icon(Icons.chevron_right_rounded, size: 16, color: theme.colorScheme.primary),
                  label: Text('Ver todas (${g.registros.length})', style: TextStyle(fontSize: 13, color: theme.colorScheme.primary)),
                ),
              ),
            ],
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
        final g = items[index];
        final pct = g.total > 0 ? (g.presente / g.total * 100).round() : 0;
        return GestureDetector(
          onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => AsistenciaDetalleView(grupo: g))),
          child: Container(
            color: theme.colorScheme.card,
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
            child: Row(children: [
              Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(g.curso.nombre, style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600, color: theme.colorScheme.foreground)),
                Text('${g.paralelo} · ${g.gestion.nombre}', style: TextStyle(fontSize: 12, color: theme.colorScheme.mutedForeground)),
              ])),
              Text('$pct%', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: pct >= 80 ? const Color(0xFF10B981) : pct >= 60 ? const Color(0xFFF59E0B) : const Color(0xFFEF4444))),
            ]),
          ),
        );
      },
    );
  }

  Widget _stat(ShadThemeData theme, String label, String value, Color color) => Padding(
    padding: const EdgeInsets.only(bottom: 8),
    child: Column(children: [
      Text(label, style: TextStyle(fontSize: 11, color: theme.colorScheme.mutedForeground)),
      Text(value, style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: color)),
    ]),
  );
}
