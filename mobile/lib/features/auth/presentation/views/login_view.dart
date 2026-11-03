import 'package:flutter/material.dart';
import 'package:get_it/get_it.dart';
import 'package:mobile_app/core/localization/app_localizations.dart';
import 'package:mobile_app/features/auth/presentation/view_models/login_view_model.dart';
import 'package:mobile_app/shared/widgets/app_toast.dart';
import 'package:mobile_app/shared/widgets/mfa_code_input.dart';
import 'package:mobile_app/shared/widgets/theme_aware_logo.dart';
import 'package:shadcn_ui/shadcn_ui.dart';

const double _largeScreenMinWidth = 600.0;

class LoginView extends StatefulWidget {
  const LoginView({super.key});

  @override
  State<LoginView> createState() => _LoginViewState();
}

class _LoginViewState extends State<LoginView> with TickerProviderStateMixin {
  final _viewModel = GetIt.instance<LoginViewModel>();
  late final AnimationController _fadeController;
  late final AnimationController _slideController;
  late final List<Animation<double>> _fadeAnimations;
  late final List<Animation<Offset>> _slideAnimations;

  @override
  void initState() {
    super.initState();

    _fadeController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 600),
    );

    _slideController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 700),
    );

    _fadeAnimations = List.generate(8, (index) {
      final start = (index * 0.08).clamp(0.0, 1.0);
      final end = (start + 0.4).clamp(0.0, 1.0);
      return CurvedAnimation(
        parent: _fadeController,
        curve: Interval(start, end, curve: Curves.easeOut),
      );
    });

    _slideAnimations = List.generate(8, (index) {
      final start = (index * 0.08).clamp(0.0, 1.0);
      final end = (start + 0.4).clamp(0.0, 1.0);
      return Tween<Offset>(
        begin: const Offset(0, 0.15),
        end: Offset.zero,
      ).animate(CurvedAnimation(
        parent: _slideController,
        curve: Interval(start, end, curve: Curves.easeOutCubic),
      ));
    });

    _fadeController.forward();
    _slideController.forward();
  }

  @override
  void dispose() {
    _fadeController.dispose();
    _slideController.dispose();
    _viewModel.dispose();
    super.dispose();
  }

  Widget _buildAnimatedItem({required int index, required Widget child}) {
    return FadeTransition(
      opacity: _fadeAnimations[index],
      child: SlideTransition(
        position: _slideAnimations[index],
        child: child,
      ),
    );
  }

  void _handleLogin() async {
    final success = await _viewModel.login();
    if (!mounted) return;

    if (_viewModel.requiresMfa) {
      _showMfaVerificationSheet(context);
      return;
    }

    if (success) {
      AppToast.show(context, AppLocalizations.of(context).loginSuccess, type: ToastType.success);
      await Future.delayed(const Duration(milliseconds: 500));
      if (mounted) {
        Navigator.pushReplacementNamed(context, '/home');
      }
    } else if (_viewModel.errorMessage != null) {
      AppToast.show(context, _viewModel.errorMessage!, type: ToastType.error);
    }
  }

  void _showMfaVerificationSheet(BuildContext context) {
    final theme = ShadTheme.of(context);
    final l10n = AppLocalizations.of(context);
    String codigo = '';
    String? errorText;

    final state = StatefulBuilder(
      builder: (ctx, setSheetState) {
        return Padding(
          padding: EdgeInsets.only(
            left: 32, right: 32, top: 24,
            bottom: MediaQuery.of(context).viewInsets.bottom + 32,
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Container(
                width: 40, height: 4,
                decoration: BoxDecoration(
                  color: theme.colorScheme.muted,
                  borderRadius: BorderRadius.circular(2),
                ),
              ),
              const SizedBox(height: 24),
              Icon(LucideIcons.shield, size: 48, color: theme.colorScheme.primary),
              const SizedBox(height: 16),
              Text(
                l10n.mfaTitle,
                style: TextStyle(
                  fontSize: 22, fontWeight: FontWeight.w700,
                  color: theme.colorScheme.foreground,
                ),
              ),
              const SizedBox(height: 12),
              Text(
                l10n.mfaDescription(_viewModel.correoParcial ?? 'tu correo'),
                textAlign: TextAlign.center,
                style: TextStyle(
                  fontSize: 14, color: theme.colorScheme.mutedForeground,
                  height: 1.5,
                ),
              ),
              const SizedBox(height: 24),
              MfaCodeInput(
                onChanged: (value) {
                  codigo = value;
                  if (errorText != null && value.length == 6) {
                    setSheetState(() => errorText = null);
                  }
                },
                hasError: errorText != null,
              ),
              if (errorText != null) ...[
                const SizedBox(height: 8),
                Text(errorText!, style: TextStyle(fontSize: 13, color: theme.colorScheme.destructive)),
              ],
              const SizedBox(height: 20),
              SizedBox(
                width: double.infinity, height: 52,
                child: ElevatedButton(
                  onPressed: _viewModel.isLoading ? null : () async {
                    final code = codigo.trim();
                    if (code.length != 6) {
                      setSheetState(() => errorText = l10n.mfaEnterCode);
                      return;
                    }
                    final success = await _viewModel.verifyMfaCode(code);
                    if (!ctx.mounted) return;
                    if (success) {
                      Navigator.pop(ctx);
                      AppToast.show(ctx, l10n.loginSuccess, type: ToastType.success);
                      await Future.delayed(const Duration(milliseconds: 500));
                      if (ctx.mounted) {
                        Navigator.pushReplacementNamed(ctx, '/home');
                      }
                    } else {
                      setSheetState(() {
                        errorText = _viewModel.errorMessage ?? l10n.mfaWrongCode;
                      });
                    }
                  },
                  style: ElevatedButton.styleFrom(
                    backgroundColor: theme.colorScheme.primary,
                    foregroundColor: theme.colorScheme.primaryForeground,
                    elevation: 0,
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                  ),
                  child: _viewModel.isLoading
                      ? SizedBox(
                          height: 20, width: 20,
                          child: CircularProgressIndicator(strokeWidth: 2, color: theme.colorScheme.primaryForeground),
                        )
                      : Text(l10n.mfaVerify, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
                ),
              ),
              const SizedBox(height: 12),
              TextButton(
                onPressed: () async {
                  final error = await _viewModel.resendMfaCode();
                  if (!ctx.mounted) return;
                  if (error == null) {
                    AppToast.show(ctx, l10n.mfaCodeResent, type: ToastType.success);
                  } else {
                    AppToast.show(ctx, error, type: ToastType.error);
                  }
                },
                child: Text(
                  l10n.mfaResend,
                  style: TextStyle(
                    fontSize: 14, fontWeight: FontWeight.w600,
                    color: theme.colorScheme.primary,
                  ),
                ),
              ),
            ],
          ),
        );
      },
    );

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: theme.colorScheme.card,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (_) => state,
    ).then((_) {
      _viewModel.resetMfa();
    });
  }

  void _showForgotCredentialsDialog(BuildContext context, ShadThemeData theme, bool isDark) {
    final l10n = AppLocalizations.of(context);
    final emailController = TextEditingController();

    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: theme.colorScheme.card,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        title: Text(
          l10n.recoverTitle,
          style: TextStyle(
            fontSize: 20,
            fontWeight: FontWeight.w700,
            color: theme.colorScheme.foreground,
          ),
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(
              l10n.recoverDescription,
              style: TextStyle(
                fontSize: 14,
                color: theme.colorScheme.mutedForeground,
                height: 1.5,
              ),
            ),
            const SizedBox(height: 20),
            ShadInput(
              controller: emailController,
              placeholder: Text(l10n.recoverEmailHint),
              keyboardType: TextInputType.emailAddress,
              leading: Icon(LucideIcons.mail, size: 18, color: theme.colorScheme.mutedForeground),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: Text(
              l10n.cancel,
              style: TextStyle(
                fontWeight: FontWeight.w600,
                color: theme.colorScheme.mutedForeground,
              ),
            ),
          ),
          ElevatedButton(
            onPressed: () async {
              final correo = emailController.text.trim();
              if (correo.isEmpty) return;
              Navigator.pop(ctx);
              await _handleRecoverCredentials(correo);
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: theme.colorScheme.primary,
              foregroundColor: theme.colorScheme.primaryForeground,
              elevation: 0,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
            ),
            child: Text(l10n.recoverSend, style: const TextStyle(fontWeight: FontWeight.w600)),
          ),
        ],
      ),
    );
  }

  Future<void> _handleRecoverCredentials(String correo) async {
    final l10n = AppLocalizations.of(context);
    AppToast.show(context, l10n.recoverSending, type: ToastType.info);
    final error = await _viewModel.recoverCredentials(correo);
    if (!mounted) return;
    if (error == null) {
      AppToast.show(context, l10n.recoverSuccess, type: ToastType.success);
    } else {
      AppToast.show(context, error, type: ToastType.error);
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = ShadTheme.of(context);
    final isDark = theme.brightness == Brightness.dark;

    return ListenableBuilder(
      listenable: _viewModel,
      builder: (context, _) {
        return Scaffold(
          backgroundColor: isDark ? const Color(0xFF0F0F0F) : const Color(0xFFF8FAFC),
          body: SafeArea(
            child: Center(
              child: SingleChildScrollView(
                padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 40),
                child: LayoutBuilder(
                  builder: (context, constraints) {
                    final cardWidth = constraints.maxWidth > _largeScreenMinWidth
                        ? 440.0
                        : constraints.maxWidth > 400
                            ? constraints.maxWidth * 0.85
                            : constraints.maxWidth;

                    return ConstrainedBox(
                      constraints: BoxConstraints(maxWidth: cardWidth),
                      child: _buildLoginForm(theme, isDark),
                    );
                  },
                ),
              ),
            ),
          ),
        );
      },
    );
  }

  Widget _buildLoginForm(ShadThemeData theme, bool isDark) {
    final l10n = AppLocalizations.of(context);
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        _buildAnimatedItem(
          index: 0,
          child: const ThemeAwareLogo(height: 80),
        ),
        const SizedBox(height: 16),
        _buildAnimatedItem(
          index: 1,
          child: SvgPicture.asset(
            'assets/undraw/graduation.svg',
            height: 130,
            colorFilter: ColorFilter.mode(theme.colorScheme.primary.withValues(alpha: 0.45), BlendMode.srcIn),
          ),
        ),
        const SizedBox(height: 32),
        _buildAnimatedItem(
          index: 2,
          child: Text(
            l10n.welcome,
            textAlign: TextAlign.center,
            style: TextStyle(
              fontSize: 28,
              fontWeight: FontWeight.w700,
              color: isDark ? Colors.white : const Color(0xFF102A43),
              letterSpacing: -0.5,
            ),
          ),
        ),
        const SizedBox(height: 8),
        _buildAnimatedItem(
          index: 3,
          child: Text(
            l10n.loginSubtitle,
            textAlign: TextAlign.center,
            style: TextStyle(
              fontSize: 15,
              color: isDark ? const Color(0xFF94A3B8) : const Color(0xFF64748B),
            ),
          ),
        ),
        const SizedBox(height: 32),
        _buildAnimatedItem(
          index: 4,
          child: _buildUsuarioField(theme, isDark),
        ),
        const SizedBox(height: 16),
        _buildAnimatedItem(
          index: 5,
          child: _buildPasswordField(theme, isDark),
        ),
        const SizedBox(height: 12),
        _buildAnimatedItem(
          index: 6,
          child: _buildRememberMeRow(theme, isDark),
        ),
        const SizedBox(height: 24),
        _buildAnimatedItem(
          index: 7,
          child: _buildLoginButton(theme, isDark),
        ),
      ],
    );
  }

  Widget _buildUsuarioField(ShadThemeData theme, bool isDark) {
    final l10n = AppLocalizations.of(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          l10n.usernameLabel,
          style: TextStyle(
            fontSize: 14,
            fontWeight: FontWeight.w600,
            color: isDark ? Colors.white : const Color(0xFF1E293B),
          ),
        ),
        const SizedBox(height: 8),
        ShadInput(
          controller: _viewModel.usuarioController,
          placeholder: Text(l10n.usernameHint),
          leading: Icon(LucideIcons.user, size: 18, color: isDark ? const Color(0xFF94A3B8) : const Color(0xFF64748B)),
        ),
      ],
    );
  }

  Widget _buildPasswordField(ShadThemeData theme, bool isDark) {
    final l10n = AppLocalizations.of(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          l10n.passwordLabel,
          style: TextStyle(
            fontSize: 14,
            fontWeight: FontWeight.w600,
            color: isDark ? Colors.white : const Color(0xFF1E293B),
          ),
        ),
        const SizedBox(height: 8),
        ShadInput(
          controller: _viewModel.passwordController,
          placeholder: Text(l10n.passwordHint),
          obscureText: _viewModel.obscurePassword,
          leading: Icon(LucideIcons.lock, size: 18, color: isDark ? const Color(0xFF94A3B8) : const Color(0xFF64748B)),
          trailing: GestureDetector(
            onTap: _viewModel.togglePasswordVisibility,
            child: Icon(
              _viewModel.obscurePassword ? LucideIcons.eyeOff : LucideIcons.eye,
              size: 18,
              color: isDark ? const Color(0xFF94A3B8) : const Color(0xFF64748B),
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildRememberMeRow(ShadThemeData theme, bool isDark) {
    final l10n = AppLocalizations.of(context);
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Flexible(
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              SizedBox(
                width: 20,
                height: 20,
                child: Checkbox(
                  value: _viewModel.rememberMe,
                  onChanged: _viewModel.toggleRememberMe,
                  activeColor: const Color(0xFF102A43),
                  checkColor: Colors.white,
                  side: BorderSide(
                    color: isDark ? const Color(0xFF64748B) : const Color(0xFFCBD5E1),
                  ),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(4),
                  ),
                ),
              ),
              const SizedBox(width: 8),
              Flexible(
                child: Text(
                  l10n.rememberMe,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(
                    fontSize: 13,
                    color: isDark ? const Color(0xFFCBD5E1) : const Color(0xFF475569),
                  ),
                ),
              ),
            ],
          ),
        ),
        TextButton(
          onPressed: () => _showForgotCredentialsDialog(context, theme, isDark),
          style: TextButton.styleFrom(
            padding: EdgeInsets.zero,
            minimumSize: Size.zero,
            tapTargetSize: MaterialTapTargetSize.shrinkWrap,
          ),
          child: Text(
            l10n.forgotCreds,
            style: TextStyle(
              fontSize: 13,
              fontWeight: FontWeight.w600,
              color: isDark ? Colors.white : const Color(0xFF102A43),
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildLoginButton(ShadThemeData theme, bool isDark) {
    return SizedBox(
      width: double.infinity,
      height: 52,
      child: ElevatedButton(
        onPressed: _viewModel.isLoading ? null : _handleLogin,
        style: ElevatedButton.styleFrom(
          backgroundColor: isDark ? Colors.white : const Color(0xFF102A43),
          foregroundColor: isDark ? const Color(0xFF102A43) : Colors.white,
          disabledBackgroundColor: isDark ? const Color(0xFF475569) : const Color(0xFF94A3B8),
          elevation: 0,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
          ),
        ),
        child: _viewModel.isLoading
            ? SizedBox(
                height: 20,
                width: 20,
                child: CircularProgressIndicator(
                  strokeWidth: 2,
                  color: isDark ? const Color(0xFF102A43) : Colors.white,
                ),
              )
            : Text(
                AppLocalizations.of(context).loginButton,
                style: const TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.w600,
                ),
              ),
      ),
    );
  }
}
