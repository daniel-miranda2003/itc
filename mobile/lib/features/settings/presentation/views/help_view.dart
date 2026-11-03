import 'package:auto_size_text/auto_size_text.dart';
import 'package:flutter/material.dart';
import 'package:mobile_app/core/localization/app_localizations.dart';
import 'package:shadcn_ui/shadcn_ui.dart';

class HelpView extends StatelessWidget {
  const HelpView({super.key});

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
          l10n.helpTitle,
          style: TextStyle(fontSize: 20, fontWeight: FontWeight.w700, color: theme.colorScheme.foreground),
        ),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(24),
              decoration: BoxDecoration(
                color: theme.colorScheme.card,
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: theme.colorScheme.border),
              ),
              child: Column(
                children: [
                  Icon(LucideIcons.circleHelp, size: 48, color: theme.colorScheme.mutedForeground.withValues(alpha: 0.6)),
                  const SizedBox(height: 16),
                  Text(
                    l10n.needHelp,
                    style: TextStyle(fontSize: 20, fontWeight: FontWeight.w700, color: theme.colorScheme.foreground),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    l10n.helpBody,
                    textAlign: TextAlign.center,
                    style: TextStyle(fontSize: 14, color: theme.colorScheme.mutedForeground),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 20),
            _buildInfoCard(
              theme,
              icon: LucideIcons.building,
              title: l10n.institution,
              subtitle: '',
              child: AutoSizeText(
                l10n.address,
                style: TextStyle(fontSize: 13, color: theme.colorScheme.mutedForeground),
                maxLines: 4,
                minFontSize: 10,
                stepGranularity: 0.5,
              ),
            ),
            const SizedBox(height: 12),
            _buildInfoCard(
              theme,
              icon: LucideIcons.mail,
              title: l10n.emailLabel,
              subtitle: 'info@itc.edu.bo',
            ),
            const SizedBox(height: 12),
            _buildInfoCard(
              theme,
              icon: LucideIcons.phone,
              title: l10n.phoneLabel,
              subtitle: '(xxx) xxx-xxxx',
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildInfoCard(ShadThemeData theme, {required IconData icon, required String title, required String subtitle, Widget? child}) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: theme.colorScheme.card,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: theme.colorScheme.border),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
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
                if (subtitle.isNotEmpty) ...[
                  const SizedBox(height: 2),
                  Text(
                    subtitle,
                    style: TextStyle(fontSize: 13, color: theme.colorScheme.mutedForeground),
                  ),
                ],
                if (child != null) ...[
                  const SizedBox(height: 4),
                  child,
                ],
              ],
            ),
          ),
        ],
      ),
    );
  }
}
