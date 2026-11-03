import 'package:flutter/material.dart';
import 'package:get_it/get_it.dart';
import 'package:mobile_app/core/localization/app_localizations.dart';
import 'package:mobile_app/core/storage/storage_service.dart';
import 'package:shadcn_ui/shadcn_ui.dart';

class NotificationsConfigView extends StatefulWidget {
  const NotificationsConfigView({super.key});

  @override
  State<NotificationsConfigView> createState() => _NotificationsConfigViewState();
}

class _NotificationsConfigViewState extends State<NotificationsConfigView> {
  final _storage = GetIt.instance<StorageService>();
  late bool _push;
  late bool _email;

  @override
  void initState() {
    super.initState();
    _push = _storage.getNotifPush();
    _email = _storage.getNotifEmail();
  }

  Future<void> _togglePush(bool v) async {
    await _storage.setNotifPush(v);
    setState(() => _push = v);
  }

  Future<void> _toggleEmail(bool v) async {
    await _storage.setNotifEmail(v);
    setState(() => _email = v);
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
        title: Text(
          l10n.notifConfigTitle,
          style: TextStyle(fontSize: 20, fontWeight: FontWeight.w700, color: theme.colorScheme.foreground),
        ),
      ),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              l10n.notifConfigSubtitle,
              style: TextStyle(fontSize: 14, color: theme.colorScheme.mutedForeground),
            ),
            const SizedBox(height: 16),
            Container(
              width: double.infinity,
              decoration: BoxDecoration(
                color: theme.colorScheme.card,
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: theme.colorScheme.border),
              ),
              child: Column(
                children: [
                  _buildToggle(
                    theme,
                    icon: LucideIcons.bell,
                    title: l10n.notifPushTitle,
                    subtitle: l10n.notifPushSubtitle,
                    value: _push,
                    onChanged: _togglePush,
                  ),
                  Divider(height: 1, color: theme.colorScheme.border.withValues(alpha: 0.5), indent: 60),
                  _buildToggle(
                    theme,
                    icon: LucideIcons.mail,
                    title: l10n.notifEmailTitle,
                    subtitle: l10n.notifEmailSubtitle,
                    value: _email,
                    onChanged: _toggleEmail,
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildToggle(
    ShadThemeData theme, {
    required IconData icon,
    required String title,
    required String subtitle,
    required bool value,
    required ValueChanged<bool> onChanged,
  }) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
      child: Row(
        children: [
          Container(
            width: 44,
            height: 44,
            decoration: BoxDecoration(
              color: theme.colorScheme.muted.withValues(alpha: 0.3),
              borderRadius: BorderRadius.circular(12),
            ),
            child: Icon(icon, size: 20, color: theme.colorScheme.mutedForeground),
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: TextStyle(fontSize: 15, fontWeight: FontWeight.w600, color: theme.colorScheme.foreground),
                ),
                Text(
                  subtitle,
                  style: TextStyle(fontSize: 12, color: theme.colorScheme.mutedForeground),
                ),
              ],
            ),
          ),
          const SizedBox(width: 8),
          Switch(
            value: value,
            onChanged: onChanged,
            activeTrackColor: theme.colorScheme.primary,
          ),
        ],
      ),
    );
  }
}
