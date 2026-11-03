import 'package:flutter/material.dart';
import 'package:get_it/get_it.dart';
import 'package:mobile_app/core/localization/app_localizations.dart';
import 'package:mobile_app/core/localization/locale_provider.dart';
import 'package:mobile_app/shared/widgets/skeleton_widget.dart';
import 'package:shadcn_ui/shadcn_ui.dart';

class LanguageView extends StatefulWidget {
  const LanguageView({super.key});

  @override
  State<LanguageView> createState() => _LanguageViewState();
}

class _LanguageViewState extends State<LanguageView> {
  bool _showSkeleton = true;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) setState(() => _showSkeleton = false);
    });
  }

  @override
  Widget build(BuildContext context) {
    final theme = ShadTheme.of(context);
    final l10n = AppLocalizations.of(context);
    final localeProvider = GetIt.instance<LocaleProvider>();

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
          l10n.langTitle,
          style: TextStyle(fontSize: 20, fontWeight: FontWeight.w700, color: theme.colorScheme.foreground),
        ),
      ),
      body: _showSkeleton ? _buildSkeleton(theme) : _buildContent(theme, l10n, localeProvider),
    );
  }

  Widget _buildContent(ShadThemeData theme, AppLocalizations l10n, LocaleProvider localeProvider) {
    return Padding(
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            l10n.selectLanguage,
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
                _buildOption(theme, localeProvider, 'es', 'Español', '🇪🇸'),
                Divider(height: 1, color: theme.colorScheme.border.withValues(alpha: 0.5), indent: 60),
                _buildOption(theme, localeProvider, 'en', 'English', '🇺🇸'),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSkeleton(ShadThemeData theme) {
    return Padding(
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Skeleton(width: 200, height: 14),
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
                _skeletonRow(theme),
                Divider(height: 1, color: theme.colorScheme.border.withValues(alpha: 0.5), indent: 60),
                _skeletonRow(theme),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _skeletonRow(ShadThemeData theme) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
      child: Row(
        children: [
          const Skeleton(width: 28, height: 28, borderRadius: 4),
          const SizedBox(width: 14),
          const Expanded(child: Skeleton(height: 16)),
          const SizedBox(width: 8),
          Container(
            width: 24,
            height: 24,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: theme.colorScheme.muted.withValues(alpha: 0.3),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildOption(ShadThemeData theme, LocaleProvider localeProvider, String code, String name, String flag) {
    final isSelected = localeProvider.languageCode == code;
    return InkWell(
      onTap: () => localeProvider.setLanguage(code),
      borderRadius: code == 'es'
          ? const BorderRadius.vertical(top: Radius.circular(20))
          : const BorderRadius.vertical(bottom: Radius.circular(20)),
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
        child: Row(
          children: [
            Text(flag, style: const TextStyle(fontSize: 28)),
            const SizedBox(width: 14),
            Expanded(
              child: Text(
                name,
                style: TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.w500,
                  color: theme.colorScheme.foreground,
                ),
              ),
            ),
            Container(
              width: 24,
              height: 24,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: isSelected ? theme.colorScheme.primary : Colors.transparent,
                border: Border.all(
                  color: isSelected ? theme.colorScheme.primary : theme.colorScheme.border,
                  width: 2,
                ),
              ),
              child: isSelected
                  ? Icon(Icons.check, size: 14, color: theme.colorScheme.primaryForeground)
                  : null,
            ),
          ],
        ),
      ),
    );
  }
}
