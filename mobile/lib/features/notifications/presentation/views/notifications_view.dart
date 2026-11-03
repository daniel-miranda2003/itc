import 'package:flutter/material.dart';
import 'package:get_it/get_it.dart';
import 'package:mobile_app/core/localization/app_localizations.dart';
import 'package:mobile_app/features/notifications/data/models/notificacion_model.dart';
import 'package:mobile_app/features/notifications/data/services/notificacion_service.dart';
import 'package:mobile_app/shared/widgets/empty_state_widget.dart';
import 'package:shadcn_ui/shadcn_ui.dart';

class NotificationsView extends StatefulWidget {
  const NotificationsView({super.key});

  @override
  State<NotificationsView> createState() => _NotificationsViewState();
}

class _NotificationsViewState extends State<NotificationsView> {
  final _service = GetIt.instance<NotificacionService>();

  List<NotificacionModel> _notificaciones = [];
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _cargar();
  }

  Future<void> _cargar() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final data = await _service.listar();
      if (!mounted) return;
      setState(() {
        _notificaciones = data;
        _loading = false;
      });
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _error = e.toString();
        _loading = false;
      });
    }
  }

  Future<void> _marcarLeida(NotificacionModel notif) async {
    if (notif.leida) return;
    try {
      await _service.marcarLeida(notif.id);
      setState(() {
        notif.leidoEn = DateTime.now();
      });
    } catch (_) {}
  }

  Future<void> _marcarTodasLeidas() async {
    try {
      await _service.marcarTodasLeidas();
      setState(() {
        for (final n in _notificaciones) {
          n.leidoEn ??= DateTime.now();
        }
      });
    } catch (_) {}
  }

  Future<void> _eliminar(NotificacionModel notif) async {
    final l10n = AppLocalizations.of(context);
    final theme = ShadTheme.of(context);
    final confirm = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: theme.colorScheme.card,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        title: Text(l10n.notifConfirmDelete),
        content: Text(l10n.notifConfirmDeleteBody),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx, false),
            child: Text(l10n.cancel),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(ctx, true),
            child: Text(l10n.notifConfirm),
          ),
        ],
      ),
    );
    if (confirm != true) return;

    try {
      await _service.eliminar(notif.id);
      setState(() {
        _notificaciones.removeWhere((n) => n.id == notif.id);
      });
    } catch (_) {}
  }

  String _formatearFecha(DateTime dt, AppLocalizations l10n) {
    final diff = DateTime.now().difference(dt);
    if (diff.inMinutes < 1) return l10n.notifJustNow;
    if (diff.inHours < 1) return l10n.notifMinAgo(diff.inMinutes);
    if (diff.inDays < 1) return l10n.notifHourAgo(diff.inHours);
    if (diff.inDays < 7) return l10n.notifDaysAgo(diff.inDays);
    return '${dt.day}/${dt.month}/${dt.year}';
  }

  Color _nivelColor(String nivel) {
    switch (nivel) {
      case 'critical':
        return Colors.red;
      case 'warning':
        return Colors.orange;
      default:
        return Colors.blue;
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final theme = ShadTheme.of(context);

    return Scaffold(
      appBar: AppBar(
        title: Text(l10n.notifications),
        actions: [
          if (_notificaciones.any((n) => !n.leida))
            TextButton(
              onPressed: _marcarTodasLeidas,
              child: Text(l10n.markAllRead),
            ),
        ],
      ),
      body: _buildBody(l10n, theme),
    );
  }

  Widget _buildBody(AppLocalizations l10n, ShadThemeData theme) {
    if (_loading) {
      return const Center(child: CircularProgressIndicator());
    }

    if (_error != null) {
      return Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(_error!, style: TextStyle(color: theme.colorScheme.destructive)),
            const SizedBox(height: 16),
            ShadButton(
              onPressed: _cargar,
              child: Text(l10n.retry),
            ),
          ],
        ),
      );
    }

    if (_notificaciones.isEmpty) {
      return Padding(
        padding: const EdgeInsets.all(32),
        child: EmptyStateWidget(
          message: l10n.noNotifications,
          subtitle: l10n.alertsHere,
          illustration: 'assets/undraw/notifications.svg',
          height: 130,
        ),
      );
    }

    return RefreshIndicator(
      onRefresh: _cargar,
      child: ListView.separated(
        padding: const EdgeInsets.symmetric(vertical: 8),
        itemCount: _notificaciones.length,
        separatorBuilder: (_, _) => const Divider(height: 1),
        itemBuilder: (context, index) {
          final notif = _notificaciones[index];
          return Dismissible(
            key: ValueKey(notif.id),
            direction: DismissDirection.endToStart,
            background: Container(
              alignment: Alignment.centerRight,
              padding: const EdgeInsets.only(right: 24),
              color: theme.colorScheme.destructive,
              child: Icon(Icons.delete_outline, color: theme.colorScheme.destructiveForeground),
            ),
            confirmDismiss: (_) async {
              await _eliminar(notif);
              return false;
            },
            child: ListTile(
              leading: CircleAvatar(
                backgroundColor: _nivelColor(notif.nivel).withAlpha(30),
                child: Icon(
                  notif.leida ? Icons.notifications_none : Icons.notifications_active,
                  color: _nivelColor(notif.nivel),
                  size: 20,
                ),
              ),
              title: Text(
                notif.titulo,
                style: TextStyle(
                  fontWeight: notif.leida ? FontWeight.normal : FontWeight.w600,
                ),
              ),
              subtitle: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const SizedBox(height: 4),
                  Text(
                    notif.mensaje,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      color: notif.leida
                          ? theme.colorScheme.mutedForeground
                          : null,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    _formatearFecha(notif.creadoEn, l10n),
                    style: TextStyle(
                      fontSize: 12,
                      color: theme.colorScheme.mutedForeground,
                    ),
                  ),
                ],
              ),
              trailing: notif.leida
                  ? null
                  : Icon(
                      Icons.circle,
                      size: 10,
                      color: _nivelColor(notif.nivel),
                    ),
              onTap: () => _marcarLeida(notif),
            ),
          );
        },
      ),
    );
  }
}
