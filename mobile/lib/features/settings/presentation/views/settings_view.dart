import 'package:flutter/material.dart';
import 'package:get_it/get_it.dart';
import 'package:mobile_app/core/localization/app_localizations.dart';
import 'package:mobile_app/features/auth/domain/repositories/auth_repository.dart';
import 'package:mobile_app/shared/theme/theme_provider.dart';
import 'package:mobile_app/shared/widgets/app_toast.dart';
import 'package:shadcn_ui/shadcn_ui.dart';

class SettingsView extends StatelessWidget {
  const SettingsView({super.key});

  @override
  Widget build(BuildContext context) {
    final theme = ShadTheme.of(context);
    final themeProvider = GetIt.instance<ThemeProvider>();
    final l10n = AppLocalizations.of(context);

    return ListenableBuilder(
      listenable: themeProvider,
      builder: (context, _) {
        final isDarkMode = themeProvider.themeMode == ThemeMode.dark;
        final isSystemMode = themeProvider.themeMode == ThemeMode.system;

        return ListView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.fromLTRB(20, 20, 20, 100),
          children: [
            const SizedBox(height: 40),
            Text(
              l10n.settings,
              style: theme.textTheme.h1.copyWith(
                color: theme.colorScheme.foreground,
              ),
            ),
            const SizedBox(height: 24),
            _buildSection(theme, l10n.account, [
              _buildTile(theme, Icons.person_outline, l10n.profile, onTap: () => Navigator.pushNamed(context, '/profile')),
              _buildTile(theme, Icons.lock_outline, l10n.changePassword, onTap: () => Navigator.pushNamed(context, '/change-password')),
            ]),
            const SizedBox(height: 16),
            _buildSection(theme, l10n.preferences, [
              _buildThemeTile(theme, isDarkMode, isSystemMode, themeProvider, l10n),
              _buildTile(theme, Icons.language, l10n.language, onTap: () => Navigator.pushNamed(context, '/language')),
              _buildTile(theme, Icons.notifications_outlined, l10n.notifications, onTap: () => Navigator.pushNamed(context, '/notifications-config')),
              _buildTile(theme, Icons.shield_outlined, 'Verificación en dos pasos', onTap: () => Navigator.pushNamed(context, '/mfa-config')),
            ]),
            const SizedBox(height: 16),
            _buildSection(theme, l10n.about, [
              _buildTile(theme, Icons.help_outline, l10n.help, onTap: () => Navigator.pushNamed(context, '/help')),
              _buildTile(theme, Icons.info_outline, l10n.version, subtitle: '1.0.0'),
            ]),
            const SizedBox(height: 32),
            _buildLogoutTile(context, theme, l10n),
          ],
        );
      },
    );
  }

  Widget _buildLogoutTile(BuildContext context, ShadThemeData theme, AppLocalizations l10n) {
    return GestureDetector(
      onTap: () => _showLogoutConfirm(context, l10n),
      child: Container(
        decoration: BoxDecoration(
          color: theme.colorScheme.card,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: theme.colorScheme.border),
        ),
        child: ListTile(
          leading: Icon(Icons.logout_rounded, color: theme.colorScheme.destructive, size: 22),
          title: Text(
            l10n.logout,
            style: TextStyle(
              fontSize: 15,
              color: theme.colorScheme.destructive,
              fontWeight: FontWeight.w500,
            ),
          ),
        ),
      ),
    );
  }

  Future<void> _showLogoutConfirm(BuildContext context, AppLocalizations l10n) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: ShadTheme.of(context).colorScheme.card,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        title: Text(l10n.logoutConfirmTitle),
        content: Text(l10n.logoutConfirmBody),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx, false),
            child: Text(l10n.cancel),
          ),
          FilledButton(
            style: FilledButton.styleFrom(
              backgroundColor: ShadTheme.of(context).colorScheme.destructive,
            ),
            onPressed: () => Navigator.pop(ctx, true),
            child: Text(l10n.confirmLogout, style: const TextStyle(color: Colors.white)),
          ),
        ],
      ),
    );

    if (confirmed != true || !context.mounted) return;

    try {
      final repo = GetIt.instance<AuthRepository>();
      await repo.logout();
      if (!context.mounted) return;
      Navigator.pushReplacementNamed(context, '/login');
    } catch (_) {
      if (!context.mounted) return;
      AppToast.show(context, 'Error al cerrar sesión', type: ToastType.error);
    }
  }

  Widget _buildThemeTile(ShadThemeData theme, bool isDarkMode, bool isSystemMode, ThemeProvider provider, AppLocalizations l10n) {
    return ListTile(
      leading: Icon(
        isSystemMode
            ? Icons.phone_android
            : (isDarkMode ? Icons.dark_mode : Icons.light_mode),
        color: theme.colorScheme.mutedForeground,
        size: 22,
      ),
      title: Text(
        l10n.theme,
        style: TextStyle(
          fontSize: 15,
          color: theme.colorScheme.foreground,
        ),
      ),
      subtitle: Text(
        isSystemMode ? l10n.themeSystem : (isDarkMode ? l10n.themeDark : l10n.themeLight),
        style: TextStyle(
          color: theme.colorScheme.mutedForeground,
          fontSize: 12,
        ),
      ),
      trailing: _ThemeToggle(
        isDarkMode: isDarkMode,
        isSystemMode: isSystemMode,
        onToggle: () => provider.toggleTheme(),
        onSetSystem: () => provider.setThemeMode(ThemeMode.system),
        theme: theme,
      ),
    );
  }

  Widget _buildSection(ShadThemeData theme, String title, List<Widget> children) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.only(left: 4, bottom: 8),
          child: Text(
            title,
            style: TextStyle(
              fontSize: 13,
              fontWeight: FontWeight.w600,
              color: theme.colorScheme.mutedForeground,
            ),
          ),
        ),
        Container(
          decoration: BoxDecoration(
            color: theme.colorScheme.card,
            borderRadius: BorderRadius.circular(16),
            border: Border.all(color: theme.colorScheme.border),
          ),
          child: Column(children: children),
        ),
      ],
    );
  }

  Widget _buildTile(ShadThemeData theme, IconData icon, String title, {Widget? trailing, String? subtitle, VoidCallback? onTap}) {
    return ListTile(
      onTap: onTap,
      leading: Icon(icon, color: theme.colorScheme.mutedForeground, size: 22),
      title: Text(
        title,
        style: TextStyle(
          fontSize: 15,
          color: theme.colorScheme.foreground,
        ),
      ),
      subtitle: subtitle != null
          ? Text(subtitle, style: TextStyle(color: theme.colorScheme.mutedForeground, fontSize: 12))
          : null,
      trailing: trailing ?? (onTap != null ? Icon(Icons.chevron_right_rounded, color: theme.colorScheme.mutedForeground, size: 20) : null),
    );
  }
}

class _ThemeToggle extends StatelessWidget {
  final bool isDarkMode;
  final bool isSystemMode;
  final VoidCallback onToggle;
  final VoidCallback onSetSystem;
  final ShadThemeData theme;

  const _ThemeToggle({
    required this.isDarkMode,
    required this.isSystemMode,
    required this.onToggle,
    required this.onSetSystem,
    required this.theme,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onLongPress: onSetSystem,
      child: GestureDetector(
        onTap: onToggle,
        child: AnimatedContainer(
          duration: const Duration(milliseconds: 250),
          width: 52,
          height: 28,
          decoration: BoxDecoration(
            color: isSystemMode
                ? theme.colorScheme.muted
                : theme.colorScheme.primary,
            borderRadius: BorderRadius.circular(14),
          ),
          child: Stack(
            children: [
              AnimatedPositioned(
                duration: const Duration(milliseconds: 250),
                curve: Curves.easeOutCubic,
                left: isDarkMode || isSystemMode ? 26 : 2,
                top: 2,
                child: Container(
                  width: 24,
                  height: 24,
                  decoration: BoxDecoration(
                    color: theme.colorScheme.background,
                    borderRadius: BorderRadius.circular(12),
                    boxShadow: [
                      BoxShadow(
                        color: Colors.black.withValues(alpha: 0.15),
                        blurRadius: 4,
                        offset: const Offset(0, 1),
                      ),
                    ],
                  ),
                  child: Center(
                    child: Icon(
                      isSystemMode
                          ? Icons.phone_android_rounded
                          : (isDarkMode ? Icons.dark_mode_rounded : Icons.light_mode_rounded),
                      size: 14,
                      color: theme.colorScheme.foreground,
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
