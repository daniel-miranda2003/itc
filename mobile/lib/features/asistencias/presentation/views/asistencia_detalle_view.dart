import 'package:flutter/material.dart';
import 'package:mobile_app/features/asistencias/data/models/asistencia_response_model.dart';
import 'package:shadcn_ui/shadcn_ui.dart';

class AsistenciaDetalleView extends StatelessWidget {
  final AsistenciasGroupModel grupo;
  const AsistenciaDetalleView({super.key, required this.grupo});

  @override
  Widget build(BuildContext context) {
    final theme = ShadTheme.of(context);
    final pct = grupo.total > 0 ? (grupo.presente / grupo.total * 100) : 0.0;

    return Scaffold(
      backgroundColor: theme.colorScheme.background,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(
          icon: Icon(LucideIcons.chevronLeft, color: theme.colorScheme.foreground),
          onPressed: () => Navigator.pop(context),
        ),
        title: Text(grupo.curso.nombre, style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: theme.colorScheme.foreground)),
      ),
      body: Column(
        children: [
          Container(
            width: double.infinity,
            margin: const EdgeInsets.fromLTRB(20, 8, 20, 0),
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: theme.colorScheme.card,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: theme.colorScheme.border),
            ),
            child: Column(children: [
              Row(mainAxisAlignment: MainAxisAlignment.spaceAround, children: [
                _stat(theme, '${grupo.presente}', 'Presentes', const Color(0xFF10B981)),
                _stat(theme, '${grupo.ausente}', 'Ausentes', const Color(0xFFEF4444)),
                _stat(theme, '${grupo.tarde}', 'Tardes', const Color(0xFFF59E0B)),
                _stat(theme, '${grupo.licencia}', 'Licencias', const Color(0xFF8B5CF6)),
              ]),
              const SizedBox(height: 12),
              ClipRRect(
                borderRadius: BorderRadius.circular(8),
                child: LinearProgressIndicator(
                  value: pct / 100,
                  backgroundColor: theme.colorScheme.muted.withValues(alpha: 0.3),
                  valueColor: AlwaysStoppedAnimation(_pctColor(pct)),
                  minHeight: 8,
                ),
              ),
              const SizedBox(height: 6),
              Text('${pct.toStringAsFixed(1)}% de asistencia · ${grupo.total} clases', style: TextStyle(fontSize: 12, color: theme.colorScheme.mutedForeground)),
              const SizedBox(height: 4),
              Text('${grupo.gestion.nombre} · Paralelo ${grupo.paralelo}', style: TextStyle(fontSize: 11, color: theme.colorScheme.mutedForeground)),
            ]),
          ),
          const SizedBox(height: 8),
          Expanded(
            child: ListView.builder(
              padding: const EdgeInsets.fromLTRB(20, 8, 20, 20),
              itemCount: grupo.registros.length,
              itemBuilder: (context, index) {
                final r = grupo.registros[index];
                return Container(
                  margin: const EdgeInsets.only(bottom: 6),
                  padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                  decoration: BoxDecoration(
                    color: theme.colorScheme.card,
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: theme.colorScheme.border.withValues(alpha: 0.5)),
                  ),
                  child: Row(children: [
                    Container(
                      width: 10, height: 10,
                      decoration: BoxDecoration(shape: BoxShape.circle, color: _estadoColor(r.estado)),
                    ),
                    const SizedBox(width: 12),
                    Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text(_fmt(r.fecha), style: TextStyle(fontSize: 13, fontWeight: FontWeight.w500, color: theme.colorScheme.foreground)),
                      if (r.entradaEn != null || r.salidaEn != null)
                        Text(
                          '${r.entradaEn != null ? _hm(r.entradaEn!) : ''}${r.entradaEn != null && r.salidaEn != null ? ' - ' : ''}${r.salidaEn != null ? _hm(r.salidaEn!) : ''}',
                          style: TextStyle(fontSize: 11, color: theme.colorScheme.mutedForeground),
                        ),
                    ]),
                    const Spacer(),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                      decoration: BoxDecoration(
                        color: _estadoColor(r.estado).withValues(alpha: 0.1),
                        borderRadius: BorderRadius.circular(6),
                      ),
                      child: Text(_estadoLabel(r.estado), style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: _estadoColor(r.estado))),
                    ),
                  ]),
                );
              },
            ),
          ),
        ],
      ),
    );
  }

  Widget _stat(ShadThemeData theme, String value, String label, Color color) {
    return Column(children: [
      Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
        decoration: BoxDecoration(color: color.withValues(alpha: 0.1), borderRadius: BorderRadius.circular(10)),
        child: Text(value, style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: color)),
      ),
      const SizedBox(height: 4),
      Text(label, style: TextStyle(fontSize: 11, color: theme.colorScheme.mutedForeground)),
    ]);
  }

  Color _pctColor(double p) => p >= 80 ? const Color(0xFF10B981) : p >= 60 ? const Color(0xFFF59E0B) : const Color(0xFFEF4444);
  Color _estadoColor(String e) => e == 'PRESENTE' ? const Color(0xFF10B981) : e == 'AUSENTE' ? const Color(0xFFEF4444) : e == 'TARDE' ? const Color(0xFFF59E0B) : const Color(0xFF8B5CF6);
  String _estadoLabel(String e) => e == 'PRESENTE' ? 'Presente' : e == 'AUSENTE' ? 'Ausente' : e == 'TARDE' ? 'Tarde' : 'Licencia';
  String _fmt(DateTime d) => '${d.day.toString().padLeft(2, '0')}/${d.month.toString().padLeft(2, '0')}/${d.year}';
  String _hm(DateTime d) => '${d.hour.toString().padLeft(2, '0')}:${d.minute.toString().padLeft(2, '0')}';
}
