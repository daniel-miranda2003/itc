import 'package:flutter/material.dart';
import 'package:get_it/get_it.dart';
import 'package:mobile_app/core/localization/app_localizations.dart';
import 'package:mobile_app/features/auth/domain/repositories/auth_repository.dart';
import 'package:mobile_app/shared/widgets/app_toast.dart';
import 'package:mobile_app/shared/widgets/mfa_code_input.dart';
import 'package:shadcn_ui/shadcn_ui.dart';

class MfaConfigView extends StatefulWidget {
  const MfaConfigView({super.key});

  @override
  State<MfaConfigView> createState() => _MfaConfigViewState();
}

class _MfaConfigViewState extends State<MfaConfigView> {
  final _repo = GetIt.instance<AuthRepository>();
  bool? _habilitado;
  String? _correo;
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _loadEstado();
  }

  Future<void> _loadEstado() async {
    setState(() => _loading = true);
    try {
      final estado = await _repo.obtenerEstadoMfa();
      if (!mounted) return;
      setState(() {
        _habilitado = estado['habilitado'] as bool? ?? false;
        _correo = estado['correo'] as String?;
      });
    } catch (e) {
      if (!mounted) return;
      final msg = e is Exception ? e.toString().replaceFirst('Exception: ', '') : 'Error inesperado';
      AppToast.show(context, msg, type: ToastType.error);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _handleToggle() async {
    if (_habilitado == true) {
      _showDesactivarDialog();
    } else {
      _showActivarFlow();
    }
  }

  void _showDesactivarDialog() {
    final theme = ShadTheme.of(context);
    final l10n = AppLocalizations.of(context);
    final passwordController = TextEditingController();
    bool showPassword = false;

    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setDialogState) => AlertDialog(
        backgroundColor: theme.colorScheme.card,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        title: Text(
          l10n.mfaDeactivateTitle,
          style: TextStyle(fontSize: 20, fontWeight: FontWeight.w700, color: theme.colorScheme.foreground),
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(
              l10n.mfaDeactivateDescription,
              style: TextStyle(fontSize: 14, color: theme.colorScheme.mutedForeground),
            ),
            const SizedBox(height: 20),
            ShadInput(
              controller: passwordController,
              obscureText: !showPassword,
              placeholder: Text(l10n.mfaDeactivatePasswordHint),
              leading: Icon(LucideIcons.lock, size: 18, color: theme.colorScheme.mutedForeground),
              trailing: GestureDetector(
                onTap: () => setDialogState(() => showPassword = !showPassword),
                child: Icon(
                  showPassword ? LucideIcons.eyeOff : LucideIcons.eye,
                  size: 18,
                  color: theme.colorScheme.mutedForeground,
                ),
              ),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
                child: Text(l10n.cancel, style: TextStyle(fontWeight: FontWeight.w600, color: theme.colorScheme.mutedForeground)),
          ),
          ElevatedButton(
            onPressed: () async {
              final pass = passwordController.text.trim();
              if (pass.isEmpty) return;
              Navigator.pop(ctx);
              try {
                await _repo.desactivarMfa(contrasenaActual: pass);
                if (!mounted) return;
                AppToast.show(context, l10n.mfaDeactivateSuccess, type: ToastType.success);
                _loadEstado();
              } catch (e) {
                if (!mounted) return;
                final msg = e is Exception ? e.toString().replaceFirst('Exception: ', '') : 'Error';
                AppToast.show(context, msg, type: ToastType.error);
              }
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: theme.colorScheme.destructive,
              foregroundColor: theme.colorScheme.primaryForeground,
              elevation: 0,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
            ),
            child: Text(l10n.mfaDeactivateDeactivate, style: const TextStyle(fontWeight: FontWeight.w600)),
          ),
        ],
      ),
      ),
    );
  }

  void _showActivarFlow() {
    final theme = ShadTheme.of(context);
    final l10n = AppLocalizations.of(context);
    String codigo = '';
    String? errorText;
    bool sending = false;

    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setDialogState) {
          return AlertDialog(
            backgroundColor: theme.colorScheme.card,
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
            title: Text(
              l10n.mfaActivateTitle,
              style: TextStyle(fontSize: 20, fontWeight: FontWeight.w700, color: theme.colorScheme.foreground),
            ),
            content: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  l10n.mfaActivateDescription(_correo != null ? ' ($_correo)' : ''),
                  style: TextStyle(fontSize: 14, color: theme.colorScheme.mutedForeground, height: 1.5),
                ),
                const SizedBox(height: 20),
                MfaCodeInput(
                  hasError: errorText != null,
                  onChanged: (value) {
                    codigo = value;
                    if (errorText != null && value.length == 6) {
                      setDialogState(() => errorText = null);
                    }
                  },
                ),
                const SizedBox(height: 20),
                SizedBox(
                  width: double.infinity,
                  child: sending
                      ? const Center(child: SizedBox(width: 20, height: 20, child: CircularProgressIndicator(strokeWidth: 2)))
                      : OutlinedButton.icon(
                          onPressed: () async {
                            setDialogState(() => sending = true);
                            try {
                              await _repo.enviarCodigoActivacionMfa();
                              if (!mounted) return;
                              AppToast.show(context, l10n.mfaActivateCodeSent, type: ToastType.success);
                            } catch (e) {
                              if (!mounted) return;
                              final msg = e is Exception ? e.toString().replaceFirst('Exception: ', '') : 'Error';
                              AppToast.show(context, msg, type: ToastType.error);
                            } finally {
                              if (ctx.mounted) setDialogState(() => sending = false);
                            }
                          },
                          icon: const Icon(LucideIcons.send, size: 16),
                          label: Text(l10n.mfaActivateSend),
                          style: OutlinedButton.styleFrom(
                            foregroundColor: theme.colorScheme.primary,
                            side: BorderSide(color: theme.colorScheme.primary.withValues(alpha: 0.3)),
                            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                          ),
                        ),
                ),
                if (errorText != null) ...[
                  const SizedBox(height: 12),
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                    decoration: BoxDecoration(
                      color: theme.colorScheme.destructive.withValues(alpha: 0.1),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Text(errorText!, style: TextStyle(fontSize: 13, color: theme.colorScheme.destructive, height: 1.4)),
                  ),
                ],
              ],
            ),
            actions: [
              TextButton(
                onPressed: () => Navigator.pop(ctx),
                child: Text(l10n.cancel, style: TextStyle(fontWeight: FontWeight.w600, color: theme.colorScheme.mutedForeground)),
              ),
              ElevatedButton(
                onPressed: () async {
                  final code = codigo.trim();
                  if (code.length != 6) {
                    setDialogState(() => errorText = l10n.mfaEnterCode);
                    return;
                  }
                  setDialogState(() => errorText = null);
                  try {
                    await _repo.activarMfa(codigo: code);
                    if (!ctx.mounted) return;
                    Navigator.pop(ctx);
                    AppToast.show(ctx, l10n.mfaActivateSuccess, type: ToastType.success);
                    _loadEstado();
                  } catch (e) {
                    if (!mounted) return;
                    final msg = e is Exception ? e.toString().replaceFirst('Exception: ', '') : 'Error';
                    setDialogState(() => errorText = msg);
                    if (ctx.mounted) AppToast.show(ctx, msg, type: ToastType.error);
                  }
                },
                style: ElevatedButton.styleFrom(
                  backgroundColor: theme.colorScheme.primary,
                  foregroundColor: theme.colorScheme.primaryForeground,
                  elevation: 0,
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                ),
                child: Text(l10n.mfaActivateActivate, style: const TextStyle(fontWeight: FontWeight.w600)),
              ),
            ],
          );
        },
      ),
    );
  }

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
        title: Text(
          AppLocalizations.of(context).mfaConfigTitle,
          style: TextStyle(fontSize: 20, fontWeight: FontWeight.w700, color: theme.colorScheme.foreground),
        ),
      ),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              AppLocalizations.of(context).mfaConfigSubtitle,
              style: TextStyle(fontSize: 14, color: theme.colorScheme.mutedForeground, height: 1.5),
            ),
            const SizedBox(height: 24),
            Container(
              width: double.infinity,
              decoration: BoxDecoration(
                color: theme.colorScheme.card,
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: theme.colorScheme.border),
              ),
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                child: Row(
                  children: [
                    Container(
                      width: 44, height: 44,
                      decoration: BoxDecoration(
                        color: (_habilitado == true ? const Color(0xFF059669) : theme.colorScheme.muted).withValues(alpha: 0.15),
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: Icon(
                        _habilitado == true ? LucideIcons.shieldCheck : LucideIcons.shield,
                        size: 20,
                        color: _habilitado == true ? const Color(0xFF059669) : theme.colorScheme.mutedForeground,
                      ),
                    ),
                    const SizedBox(width: 14),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            AppLocalizations.of(context).mfaConfigLabel,
                            style: TextStyle(fontSize: 15, fontWeight: FontWeight.w600, color: theme.colorScheme.foreground),
                          ),
                          Text(
                            _loading
                                ? AppLocalizations.of(context).mfaConfigLoading
                                : (_habilitado == true ? AppLocalizations.of(context).mfaConfigEnabled : AppLocalizations.of(context).mfaConfigDisabled),
                            style: TextStyle(fontSize: 12, color: _habilitado == true ? const Color(0xFF059669) : theme.colorScheme.mutedForeground),
                          ),
                        ],
                      ),
                    ),
                    if (_loading)
                      const SizedBox(width: 24, height: 24, child: CircularProgressIndicator(strokeWidth: 2))
                    else
                      Switch(
                        value: _habilitado ?? false,
                        onChanged: (_) => _handleToggle(),
                        activeTrackColor: theme.colorScheme.primary,
                      ),
                  ],
                ),
              ),
            ),
            if (_habilitado == true) ...[
              const SizedBox(height: 16),
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: const Color(0xFFFEF3C7),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: const Color(0xFFFDE68A)),
                ),
                child: const Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Icon(LucideIcons.info, size: 16, color: Color(0xFF92400E)),
                    SizedBox(width: 10),
                    Expanded(
                      child: Text(
                        'Con MFA activo, te pediremos un código de verificación por correo cada vez que inicies sesión.',
                        style: TextStyle(fontSize: 13, color: Color(0xFF92400E), height: 1.5),
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}
