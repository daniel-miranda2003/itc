import 'package:flutter/material.dart';
import 'package:mobile_app/features/calificaciones/data/models/calificacion_response_model.dart';
import 'package:shadcn_ui/shadcn_ui.dart';

class CalificacionDetalleView extends StatelessWidget {
  final CalificacionesGroupModel grupo;
  const CalificacionDetalleView({super.key, required this.grupo});

  @override
  Widget build(BuildContext context) {
    final theme = ShadTheme.of(context);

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
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              gradient: LinearGradient(colors: [theme.colorScheme.primary.withValues(alpha: 0.1), Colors.transparent]),
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: theme.colorScheme.border),
            ),
            child: Column(children: [
              Text('Promedio', style: TextStyle(fontSize: 13, color: theme.colorScheme.mutedForeground)),
              const SizedBox(height: 4),
              Text(grupo.promedio.toStringAsFixed(1),
                  style: TextStyle(fontSize: 40, fontWeight: FontWeight.w800, color: _promColor(grupo.promedio))),
              const SizedBox(height: 8),
              Text('${grupo.actividades.length} actividades · ${grupo.gestion.nombre} · Par. ${grupo.paralelo}',
                  style: TextStyle(fontSize: 12, color: theme.colorScheme.mutedForeground)),
            ]),
          ),
          const SizedBox(height: 8),
          Expanded(
            child: ListView.builder(
              padding: const EdgeInsets.fromLTRB(20, 8, 20, 20),
              itemCount: grupo.actividades.length,
              itemBuilder: (context, index) {
                final a = grupo.actividades[index];
                return Container(
                  margin: const EdgeInsets.only(bottom: 8),
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: theme.colorScheme.card,
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: theme.colorScheme.border.withValues(alpha: 0.5)),
                  ),
                  child: Row(children: [
                    Container(
                      width: 40, height: 40,
                      decoration: BoxDecoration(color: _tColor(a.tipo).withValues(alpha: 0.12), borderRadius: BorderRadius.circular(10)),
                      child: Icon(_tIcon(a.tipo), size: 20, color: _tColor(a.tipo)),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        Text(a.titulo, style: TextStyle(fontSize: 14, fontWeight: FontWeight.w500, color: theme.colorScheme.foreground)),
                        const SizedBox(height: 2),
                        Row(children: [
                          Text(a.tipo, style: TextStyle(fontSize: 11, color: theme.colorScheme.mutedForeground)),
                          if (a.pesoPct != null) ...[
                            const SizedBox(width: 8),
                            Text('${a.pesoPct!.toStringAsFixed(0)}%', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w500, color: theme.colorScheme.mutedForeground)),
                          ],
                          if (a.fechaEntrega != null) ...[
                            const SizedBox(width: 8),
                            Text(_fmt(a.fechaEntrega!), style: TextStyle(fontSize: 11, color: theme.colorScheme.mutedForeground)),
                          ],
                        ]),
                      ]),
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                      decoration: BoxDecoration(
                        color: (a.publicada ? _sColor(a.puntaje) : theme.colorScheme.mutedForeground).withValues(alpha: 0.1),
                        borderRadius: BorderRadius.circular(10),
                      ),
                      child: Text(
                        a.publicada ? a.puntaje.toStringAsFixed(1) : '--',
                        style: TextStyle(
                          fontSize: 16, fontWeight: FontWeight.w700,
                          color: a.publicada ? _sColor(a.puntaje) : theme.colorScheme.mutedForeground,
                        ),
                      ),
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

  Color _promColor(double p) => p >= 85 ? const Color(0xFF10B981) : p >= 70 ? const Color(0xFFF59E0B) : const Color(0xFFEF4444);
  Color _sColor(double p) => p >= 85 ? const Color(0xFF10B981) : p >= 70 ? const Color(0xFFF59E0B) : const Color(0xFFEF4444);
  Color _tColor(String t) => t == 'EXAMEN' ? const Color(0xFF8B5CF6) : t == 'PRACTICA' ? const Color(0xFF2563EB) : t == 'PROYECTO' ? const Color(0xFF10B981) : const Color(0xFF06B6D4);
  IconData _tIcon(String t) => t == 'EXAMEN' ? Icons.edit_note_rounded : t == 'PRACTICA' ? Icons.handyman_rounded : t == 'PROYECTO' ? Icons.folder_rounded : Icons.assignment_rounded;
  String _fmt(DateTime d) => '${d.day.toString().padLeft(2, '0')}/${d.month.toString().padLeft(2, '0')}/${d.year}';
}
