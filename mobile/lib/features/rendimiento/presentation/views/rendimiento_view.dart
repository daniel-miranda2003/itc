import 'package:flutter/material.dart';
import 'package:get_it/get_it.dart';
import 'package:mobile_app/core/localization/app_localizations.dart';
import 'package:mobile_app/features/estudiantes/domain/repositories/estudiante_repository.dart';
import 'package:mobile_app/features/rendimiento/data/models/rendimiento_response_model.dart';
import 'package:mobile_app/shared/widgets/empty_state_widget.dart';
import 'package:mobile_app/shared/widgets/search_sort_bar.dart';
import 'package:mobile_app/shared/widgets/skeleton_widget.dart';
import 'package:shadcn_ui/shadcn_ui.dart';

class RendimientoView extends StatefulWidget {
  const RendimientoView({super.key});

  @override
  State<RendimientoView> createState() => _RendimientoViewState();
}

class _RendimientoViewState extends State<RendimientoView> {
  final _repo = GetIt.instance<EstudianteRepository>();
  final _searchCtrl = TextEditingController();
  RendimientoResponseModel? _data;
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
      final data = await _repo.getRendimiento();
      if (mounted) setState(() { _data = data; _loading = false; });
    } catch (_) {
      if (mounted) setState(() { _loading = false; });
    }
  }

  List<RendimientoCursoModel> _filteredCursos() {
    if (_data == null) return [];
    var r = _data!.cursos.where((c) {
      if (_query.isEmpty) return true;
      return c.curso.nombre.toLowerCase().contains(_query);
    }).toList();
    r.sort((a, b) {
      final pa = a.promedio ?? 0;
      final pb = b.promedio ?? 0;
      return _sortAsc ? pa.compareTo(pb) : pb.compareTo(pa);
    });
    return r;
  }

  double _overallAsist() {
    if (_data == null || _data!.cursos.isEmpty) return 0;
    final vals = _data!.cursos.map((c) => c.asistencia).where((a) => a != null).cast<int>().toList();
    if (vals.isEmpty) return 0;
    return vals.reduce((a, b) => a + b) / vals.length;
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
        title: Text(l10n.performance, style: TextStyle(fontSize: 20, fontWeight: FontWeight.w700, color: theme.colorScheme.foreground)),
        actions: [
          if (!_loading)
            IconButton(
              icon: Icon(_isListView ? Icons.grid_view_rounded : Icons.list_rounded, color: theme.colorScheme.mutedForeground),
              onPressed: () => setState(() => _isListView = !_isListView),
            ),
        ],
      ),
      body: _loading
          ? const RendimientoSkeleton()
          : _data == null
              ? const EmptyStateWidget(message: 'No hay datos de rendimiento', subtitle: 'Aún no tienes datos de rendimiento académico')
              : Column(children: [
                  SearchSortBar(
                    controller: _searchCtrl,
                    sortAscending: _sortAsc,
                    onToggleSort: () => setState(() => _sortAsc = !_sortAsc),
                    hintText: 'Buscar por curso...',
                  ),
                  Expanded(
                    child: _isListView ? _buildListView(theme, _filteredCursos()) : _buildCardView(theme, _filteredCursos()),
                  ),
                ]),
    );
  }

  Widget _buildCardView(ShadThemeData theme, List<RendimientoCursoModel> items) {
    final overall = _data!.promedioGeneral;
    final overallAsist = _overallAsist();
    return ListView.builder(
      padding: const EdgeInsets.fromLTRB(20, 0, 20, 20),
      itemCount: items.length + 1,
      itemBuilder: (context, index) {
        if (index == 0) {
          return Container(
            margin: const EdgeInsets.only(bottom: 20),
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              gradient: LinearGradient(colors: [theme.colorScheme.primary, theme.colorScheme.primary.withValues(alpha: 0.8)]),
              borderRadius: BorderRadius.circular(20),
            ),
            child: Column(children: [
              Text('Rendimiento General', style: TextStyle(fontSize: 14, fontWeight: FontWeight.w500, color: Colors.white.withValues(alpha: 0.85))),
              const SizedBox(height: 8),
              Row(mainAxisAlignment: MainAxisAlignment.center, children: [
                Column(children: [
                  Text(overall.toStringAsFixed(1), style: const TextStyle(fontSize: 40, fontWeight: FontWeight.w800, color: Colors.white)),
                  Text('Promedio', style: TextStyle(fontSize: 12, color: Colors.white.withValues(alpha: 0.75))),
                ]),
                const Padding(
                  padding: EdgeInsets.symmetric(horizontal: 24),
                  child: Text('|', style: TextStyle(fontSize: 32, color: Colors.white30)),
                ),
                Column(children: [
                  Text('${overallAsist.round()}%', style: const TextStyle(fontSize: 40, fontWeight: FontWeight.w800, color: Colors.white)),
                  Text('Asistencia', style: TextStyle(fontSize: 12, color: Colors.white.withValues(alpha: 0.75))),
                ]),
              ]),
            ]),
          );
        }
        final c = items[index - 1];
        final prom = c.promedio ?? 0;
        final asist = c.asistencia ?? 0;
        return Container(
          margin: const EdgeInsets.only(bottom: 12),
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(color: theme.colorScheme.card, borderRadius: BorderRadius.circular(16), border: Border.all(color: theme.colorScheme.border)),
          child: Row(children: [
            Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(c.curso.nombre, style: TextStyle(fontSize: 15, fontWeight: FontWeight.w600, color: theme.colorScheme.foreground)),
              const SizedBox(height: 4),
              Row(children: [
                Text('Prom: ${prom.toStringAsFixed(1)}', style: TextStyle(fontSize: 13, color: _scoreColor(prom), fontWeight: FontWeight.w500)),
                const SizedBox(width: 12),
                Text('Asist: $asist%', style: TextStyle(fontSize: 13, color: _scoreColor(asist.toDouble()))),
              ]),
            ])),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
              decoration: BoxDecoration(color: _scoreColor(prom).withValues(alpha: 0.12), borderRadius: BorderRadius.circular(12)),
              child: Text(prom.toStringAsFixed(1), style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: _scoreColor(prom))),
            ),
          ]),
        );
      },
    );
  }

  Widget _buildListView(ShadThemeData theme, List<RendimientoCursoModel> items) {
    final overall = _data!.promedioGeneral;
    return ListView.separated(
      padding: const EdgeInsets.fromLTRB(20, 0, 20, 20),
      itemCount: items.length + 1,
      separatorBuilder: (_, i) => i == 0 ? const SizedBox(height: 12) : Divider(height: 1, color: theme.colorScheme.border.withValues(alpha: 0.5), indent: 16, endIndent: 16),
      itemBuilder: (context, index) {
        if (index == 0) {
          return Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              gradient: LinearGradient(colors: [theme.colorScheme.primary, theme.colorScheme.primary.withValues(alpha: 0.8)]),
              borderRadius: BorderRadius.circular(16),
            ),
            child: Row(mainAxisAlignment: MainAxisAlignment.spaceAround, children: [
              Column(children: [
                Text(overall.toStringAsFixed(1), style: const TextStyle(fontSize: 28, fontWeight: FontWeight.w800, color: Colors.white)),
                Text('Promedio', style: TextStyle(fontSize: 12, color: Colors.white.withValues(alpha: 0.75))),
              ]),
              Column(children: [
                Text('${_overallAsist().round()}%', style: const TextStyle(fontSize: 28, fontWeight: FontWeight.w800, color: Colors.white)),
                Text('Asistencia', style: TextStyle(fontSize: 12, color: Colors.white.withValues(alpha: 0.75))),
              ]),
            ]),
          );
        }
        final c = items[index - 1];
        final prom = c.promedio ?? 0;
        final asist = c.asistencia ?? 0;
        return Container(
          color: theme.colorScheme.card,
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
          child: Row(children: [
            Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(c.curso.nombre, style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600, color: theme.colorScheme.foreground)),
              Text('Asist: $asist%', style: TextStyle(fontSize: 12, color: _scoreColor(asist.toDouble()))),
            ])),
            Text(prom.toStringAsFixed(1), style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: _scoreColor(prom))),
          ]),
        );
      },
    );
  }

  Color _scoreColor(double v) => v >= 80 ? const Color(0xFF10B981) : v >= 60 ? const Color(0xFFF59E0B) : const Color(0xFFEF4444);
}
