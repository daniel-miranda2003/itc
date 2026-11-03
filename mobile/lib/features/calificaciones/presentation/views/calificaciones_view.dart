import 'package:flutter/material.dart';
import 'package:get_it/get_it.dart';
import 'package:mobile_app/core/localization/app_localizations.dart';
import 'package:mobile_app/features/calificaciones/presentation/views/calificacion_detalle_view.dart';
import 'package:mobile_app/features/estudiantes/domain/repositories/estudiante_repository.dart';
import 'package:mobile_app/shared/widgets/empty_state_widget.dart';
import 'package:mobile_app/shared/widgets/search_sort_bar.dart';
import 'package:mobile_app/shared/widgets/skeleton_widget.dart';
import 'package:shadcn_ui/shadcn_ui.dart';

class CalificacionesView extends StatefulWidget {
  const CalificacionesView({super.key});

  @override
  State<CalificacionesView> createState() => _CalificacionesViewState();
}

class _CalificacionesViewState extends State<CalificacionesView> {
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
      final data = await _repo.getCalificaciones();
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
    r.sort((a, b) => _sortAsc
        ? a.promedio.compareTo(b.promedio)
        : b.promedio.compareTo(a.promedio));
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
        title: Text(l10n.grades, style: TextStyle(fontSize: 20, fontWeight: FontWeight.w700, color: theme.colorScheme.foreground)),
        actions: [
          if (!_loading)
            IconButton(
              icon: Icon(_isListView ? Icons.grid_view_rounded : Icons.list_rounded, color: theme.colorScheme.mutedForeground),
              onPressed: () => setState(() => _isListView = !_isListView),
            ),
        ],
      ),
      body: _loading
          ? const CalificacionesSkeleton()
          : _groups == null || _groups!.isEmpty
              ? const EmptyStateWidget(message: 'No hay calificaciones registradas', subtitle: 'Aún no tienes calificaciones disponibles')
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
        final sorted = [...g.actividades];
        sorted.sort((a, b) {
          final da = a.fechaEntrega ?? DateTime(2000);
          final db = b.fechaEntrega ?? DateTime(2000);
          return _sortAsc ? da.compareTo(db) : db.compareTo(da);
        });
        return Container(
          margin: const EdgeInsets.only(bottom: 16),
          decoration: BoxDecoration(color: theme.colorScheme.card, borderRadius: BorderRadius.circular(16), border: Border.all(color: theme.colorScheme.border)),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                borderRadius: const BorderRadius.vertical(top: Radius.circular(16)),
                gradient: LinearGradient(colors: [theme.colorScheme.primary.withValues(alpha: 0.1), Colors.transparent]),
              ),
              child: Row(children: [
                Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(g.curso.nombre, style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: theme.colorScheme.foreground)),
                  const SizedBox(height: 4),
                  Text('${g.gestion.nombre} · Paralelo ${g.paralelo}', style: TextStyle(fontSize: 12, color: theme.colorScheme.mutedForeground)),
                ])),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                  decoration: BoxDecoration(color: _pColor(g.promedio).withValues(alpha: 0.12), borderRadius: BorderRadius.circular(12)),
                  child: Text(g.promedio.toStringAsFixed(1), style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: _pColor(g.promedio))),
                ),
              ]),
            ),
            Padding(padding: const EdgeInsets.symmetric(horizontal: 16), child: Divider(color: theme.colorScheme.border.withValues(alpha: 0.5))),
            ...sorted.take(4).map((a) => Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
              child: Row(children: [
                Container(
                  width: 36, height: 36,
                  decoration: BoxDecoration(color: _tColor(a.tipo).withValues(alpha: 0.12), borderRadius: BorderRadius.circular(10)),
                  child: Icon(_tIcon(a.tipo), size: 18, color: _tColor(a.tipo)),
                ),
                const SizedBox(width: 12),
                Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(a.titulo, style: TextStyle(fontSize: 13, fontWeight: FontWeight.w500, color: theme.colorScheme.foreground)),
                  if (a.pesoPct != null)
                    Text('${a.tipo} · ${a.pesoPct!.toStringAsFixed(0)}%', style: TextStyle(fontSize: 11, color: theme.colorScheme.mutedForeground)),
                ])),
                Text(a.publicada ? a.puntaje.toStringAsFixed(1) : '--',
                    style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600,
                        color: a.publicada ? _sColor(a.puntaje) : theme.colorScheme.mutedForeground)),
              ]),
            )),
            if (g.actividades.length > 4)
              Align(
                alignment: Alignment.centerRight,
                child: TextButton.icon(
                  onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => CalificacionDetalleView(grupo: g))),
                  icon: Icon(Icons.chevron_right_rounded, size: 16, color: theme.colorScheme.primary),
                  label: Text('Ver todas (${g.actividades.length})', style: TextStyle(fontSize: 13, color: theme.colorScheme.primary)),
                ),
              )
            else
              const SizedBox(height: 8),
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
        return GestureDetector(
          onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => CalificacionDetalleView(grupo: g))),
          child: Container(
            color: theme.colorScheme.card,
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
            child: Row(children: [
              Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(g.curso.nombre, style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600, color: theme.colorScheme.foreground)),
                Text('${g.gestion.nombre} · Par. ${g.paralelo}', style: TextStyle(fontSize: 12, color: theme.colorScheme.mutedForeground)),
              ])),
              Text(g.promedio.toStringAsFixed(1), style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: _pColor(g.promedio))),
            ]),
          ),
        );
      },
    );
  }

  Color _pColor(double p) => p >= 85 ? const Color(0xFF10B981) : p >= 70 ? const Color(0xFFF59E0B) : const Color(0xFFEF4444);
  Color _sColor(double p) => p >= 85 ? const Color(0xFF10B981) : p >= 70 ? const Color(0xFFF59E0B) : const Color(0xFFEF4444);
  Color _tColor(String t) => t == 'EXAMEN' ? const Color(0xFF8B5CF6) : t == 'PRACTICA' ? const Color(0xFF2563EB) : t == 'PROYECTO' ? const Color(0xFF10B981) : const Color(0xFF06B6D4);
  IconData _tIcon(String t) => t == 'EXAMEN' ? Icons.edit_note_rounded : t == 'PRACTICA' ? Icons.handyman_rounded : t == 'PROYECTO' ? Icons.folder_rounded : Icons.assignment_rounded;
}
