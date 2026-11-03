import 'package:flutter/material.dart';
import 'package:get_it/get_it.dart';
import 'package:mobile_app/core/localization/app_localizations.dart';
import 'package:mobile_app/features/profile/presentation/view_models/perfil_view_model.dart';
import 'package:mobile_app/shared/widgets/empty_state_widget.dart';
import 'package:mobile_app/shared/widgets/skeleton_widget.dart';
import 'package:shadcn_ui/shadcn_ui.dart';

class PerfilView extends StatefulWidget {
  const PerfilView({super.key});

  @override
  State<PerfilView> createState() => _PerfilViewState();
}

class _PerfilViewState extends State<PerfilView> {
  final _viewModel = GetIt.instance<PerfilViewModel>();

  @override
  void initState() {
    super.initState();
    _viewModel.load();
  }

  @override
  void dispose() {
    _viewModel.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final theme = ShadTheme.of(context);
    final l10n = AppLocalizations.of(context);

    return ListenableBuilder(
      listenable: _viewModel,
      builder: (context, _) {
        return Scaffold(
          backgroundColor: theme.colorScheme.background,
          appBar: AppBar(
            backgroundColor: Colors.transparent,
            elevation: 0,
            leading: IconButton(
              icon: Icon(
                LucideIcons.chevronLeft,
                color: theme.colorScheme.foreground,
              ),
              onPressed: () => Navigator.pop(context),
            ),
            title: Text(
              l10n.profileTitle,
              style: TextStyle(
                fontSize: 20,
                fontWeight: FontWeight.w700,
                color: theme.colorScheme.foreground,
              ),
            ),
          ),
          body: _buildBody(theme, l10n),
        );
      },
    );
  }

  Widget _buildBody(ShadThemeData theme, AppLocalizations l10n) {
    if (_viewModel.isLoading) {
      return _buildLoadingState(theme);
    }

    if (_viewModel.perfil == null) {
      return _buildErrorState(theme, l10n);
    }

    return RefreshIndicator(
      onRefresh: _viewModel.load,
      child: SingleChildScrollView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.fromLTRB(20, 0, 20, 100),
        child: Column(
          children: [
            _buildHeader(theme),
            const SizedBox(height: 28),
            _buildInfoSection(theme, l10n),
            const SizedBox(height: 20),
            _buildContactosSection(theme, l10n),
            const SizedBox(height: 20),
            _buildAccountSection(theme, l10n),
          ],
        ),
      ),
    );
  }

  Widget _buildLoadingState(ShadThemeData theme) {
    return const ProfileSkeleton();
  }

  Widget _buildErrorState(ShadThemeData theme, AppLocalizations l10n) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(
              LucideIcons.userX,
              size: 64,
              color: theme.colorScheme.mutedForeground,
            ),
            const SizedBox(height: 16),
            Text(
              l10n.errorLoading,
              style: TextStyle(
                fontSize: 16,
                color: theme.colorScheme.mutedForeground,
              ),
            ),
            const SizedBox(height: 24),
            ElevatedButton(
              onPressed: _viewModel.load,
              style: ElevatedButton.styleFrom(
                backgroundColor: theme.colorScheme.primary,
                foregroundColor: theme.colorScheme.primaryForeground,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(12),
                ),
              ),
              child: Text(l10n.retry),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildHeader(ShadThemeData theme) {
    final perfil = _viewModel.perfil!;

    return Column(
      children: [
        const SizedBox(height: 8),
        _buildAvatar(theme, perfil),
        const SizedBox(height: 20),
        Text(
          perfil.nombreCompleto,
          textAlign: TextAlign.center,
          style: TextStyle(
            fontSize: 24,
            fontWeight: FontWeight.w700,
            color: theme.colorScheme.foreground,
          ),
        ),
        if (perfil.appUsuario != null) ...[
          const SizedBox(height: 4),
          Text(
            '@${perfil.appUsuario}',
            style: TextStyle(
              fontSize: 14,
              color: theme.colorScheme.mutedForeground,
            ),
          ),
        ],
      ],
    );
  }

  Widget _buildAvatar(ShadThemeData theme, dynamic perfil) {
    final imagen = perfil.imagen;
    if (imagen != null && imagen.isNotEmpty) {
      return CircleAvatar(
        radius: 52,
        backgroundColor: theme.colorScheme.muted,
        backgroundImage: NetworkImage(imagen),
      );
    }

    return Container(
      width: 104,
      height: 104,
      decoration: BoxDecoration(
        gradient: LinearGradient(
          colors: [
            theme.colorScheme.primary,
            theme.colorScheme.primary.withValues(alpha: 0.7),
          ],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        shape: BoxShape.circle,
      ),
      child: Center(
        child: Text(
          _viewModel.iniciales,
          style: TextStyle(
            fontSize: 36,
            fontWeight: FontWeight.w700,
            color: theme.colorScheme.primaryForeground,
          ),
        ),
      ),
    );
  }

  Widget _buildInfoSection(ShadThemeData theme, AppLocalizations l10n) {
    final perfil = _viewModel.perfil!;
    final items = <_InfoItem>[
      if (perfil.ci != null)
        _InfoItem(LucideIcons.idCard, l10n.ci, perfil.ci!),
      _InfoItem(LucideIcons.mail, l10n.email, perfil.correo ?? '—'),
      _InfoItem(LucideIcons.phone, l10n.phone, _viewModel.telefonoFormateado),
      _InfoItem(LucideIcons.cake, l10n.birthDate,
          _viewModel.fechaNacimientoFormateada),
      if (perfil.lugarNacimiento != null)
        _InfoItem(LucideIcons.mapPin, l10n.birthplace,
            perfil.lugarNacimiento!),
      if (perfil.genero.isNotEmpty)
        _InfoItem(
            LucideIcons.user, l10n.gender, _viewModel.generoLabel),
    ];

    return _buildSectionCard(
      theme,
      title: l10n.personalInfo,
      icon: LucideIcons.user,
      child: Column(
        children: List.generate(items.length, (index) {
          final item = items[index];
          final isLast = index == items.length - 1;
          return _buildInfoRow(theme, item, isLast: isLast);
        }),
      ),
    );
  }

  Widget _buildContactosSection(ShadThemeData theme, AppLocalizations l10n) {
    final contactos = _viewModel.contactos;

    return _buildSectionCard(
      theme,
      title: l10n.emergencyContacts,
      icon: LucideIcons.phoneCall,
      child: contactos.isEmpty
          ? SizedBox(
              height: 140,
              child: EmptyStateWidget(
                message: l10n.noContacts,
                height: 80,
              ),
            )
          : Column(
              children: List.generate(contactos.length, (index) {
                final c = contactos[index];
                final isLast = index == contactos.length - 1;
                return _buildContactoRow(theme, c, isLast: isLast);
              }),
            ),
    );
  }

  Widget _buildAccountSection(ShadThemeData theme, AppLocalizations l10n) {
    final perfil = _viewModel.perfil!;

    return _buildSectionCard(
      theme,
      title: l10n.accountSection,
      icon: LucideIcons.shield,
      child: Column(
        children: [
          _buildInfoRow(
            theme,
            _InfoItem(LucideIcons.atSign, l10n.appUsername, perfil.appUsuario ?? '—'),
            isLast: false,
          ),
          _buildInfoRow(
            theme,
            _InfoItem(LucideIcons.fingerprint, l10n.studentId, perfil.id),
            isLast: true,
          ),
        ],
      ),
    );
  }

  Widget _buildSectionCard(
    ShadThemeData theme, {
    required String title,
    required IconData icon,
    required Widget child,
  }) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: theme.colorScheme.card,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: theme.colorScheme.border),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(icon, size: 18, color: theme.colorScheme.foreground),
              const SizedBox(width: 8),
              Text(
                title,
                style: TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.w700,
                  color: theme.colorScheme.foreground,
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),
          child,
        ],
      ),
    );
  }

  Widget _buildInfoRow(
    ShadThemeData theme,
    _InfoItem item, {
    bool isLast = false,
  }) {
    return Container(
      padding: const EdgeInsets.symmetric(vertical: 14),
      decoration: BoxDecoration(
        border: isLast
            ? null
            : Border(
                bottom: BorderSide(
                  color: theme.colorScheme.border.withValues(alpha: 0.5),
                ),
              ),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            width: 36,
            height: 36,
            decoration: BoxDecoration(
              color: theme.colorScheme.muted.withValues(alpha: 0.3),
              borderRadius: BorderRadius.circular(10),
            ),
            child: Icon(
              item.icon,
              size: 18,
              color: theme.colorScheme.mutedForeground,
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  item.label,
                  style: TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.w500,
                    color: theme.colorScheme.mutedForeground,
                  ),
                ),
                const SizedBox(height: 2),
                Text(
                  item.value,
                  style: TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w500,
                    color: theme.colorScheme.foreground,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildContactoRow(
    ShadThemeData theme,
    dynamic contacto, {
    bool isLast = false,
  }) {
    return Container(
      padding: const EdgeInsets.symmetric(vertical: 14),
      decoration: BoxDecoration(
        border: isLast
            ? null
            : Border(
                bottom: BorderSide(
                  color: theme.colorScheme.border.withValues(alpha: 0.5),
                ),
              ),
      ),
      child: Row(
        children: [
          Container(
            width: 44,
            height: 44,
            decoration: BoxDecoration(
              color: const Color(0xFF06B6D4).withValues(alpha: 0.1),
              borderRadius: BorderRadius.circular(12),
            ),
            child: const Icon(
              LucideIcons.userRound,
              size: 20,
              color: Color(0xFF06B6D4),
            ),
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  contacto.nombreCompleto,
                  style: TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w600,
                    color: theme.colorScheme.foreground,
                  ),
                ),
                const SizedBox(height: 2),
                Text(
                  contacto.relacion,
                  style: TextStyle(
                    fontSize: 13,
                    color: theme.colorScheme.mutedForeground,
                  ),
                ),
              ],
            ),
          ),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
            decoration: BoxDecoration(
              color: theme.colorScheme.muted.withValues(alpha: 0.3),
              borderRadius: BorderRadius.circular(8),
            ),
            child: Text(
              contacto.telefono,
              style: TextStyle(
                fontSize: 13,
                fontWeight: FontWeight.w500,
                color: theme.colorScheme.foreground,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _InfoItem {
  final IconData icon;
  final String label;
  final String value;
  const _InfoItem(this.icon, this.label, this.value);
}
