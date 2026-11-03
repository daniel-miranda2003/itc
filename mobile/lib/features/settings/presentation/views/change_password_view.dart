import 'package:flutter/material.dart';
import 'package:get_it/get_it.dart';
import 'package:mobile_app/core/localization/app_localizations.dart';
import 'package:mobile_app/features/auth/domain/use_cases/cambiar_contrasena_use_case.dart';
import 'package:mobile_app/shared/widgets/app_toast.dart';
import 'package:shadcn_ui/shadcn_ui.dart';

class ChangePasswordView extends StatefulWidget {
  const ChangePasswordView({super.key});

  @override
  State<ChangePasswordView> createState() => _ChangePasswordViewState();
}

class _ChangePasswordViewState extends State<ChangePasswordView> {
  final _useCase = GetIt.instance<CambiarContrasenaUseCase>();

  final _currentCtrl = TextEditingController();
  final _newCtrl = TextEditingController();
  final _confirmCtrl = TextEditingController();

  bool _obscureCurrent = true;
  bool _obscureNew = true;
  bool _obscureConfirm = true;
  bool _isLoading = false;
  String? _error;

  @override
  void dispose() {
    _currentCtrl.dispose();
    _newCtrl.dispose();
    _confirmCtrl.dispose();
    super.dispose();
  }

  bool get _hasMinLength => _newCtrl.text.length >= 6;
  bool get _hasNumber => RegExp(r'[0-9]').hasMatch(_newCtrl.text);
  bool get _hasSpecialChar => RegExp(r'[!@#$%^&*(),.?":{}|<>_\-+=\[\]\\;§]').hasMatch(_newCtrl.text);

  bool get _isFormValid =>
      _currentCtrl.text.isNotEmpty &&
      _newCtrl.text.isNotEmpty &&
      _confirmCtrl.text.isNotEmpty &&
      _newCtrl.text == _confirmCtrl.text &&
      _hasMinLength &&
      _hasNumber &&
      _hasSpecialChar;

  bool get _hasNewText => _newCtrl.text.isNotEmpty;

  Future<void> _handleSave() async {
    setState(() {
      _isLoading = true;
      _error = null;
    });

    try {
      await _useCase.execute(
        contrasenaActual: _currentCtrl.text,
        contrasenaNueva: _newCtrl.text,
      );
      if (!mounted) return;
      AppToast.show(context, AppLocalizations.of(context).passwordSuccess, type: ToastType.success);
      await Future.delayed(const Duration(milliseconds: 500));
      if (!mounted) return;
      Navigator.pop(context);
    } catch (e) {
      setState(() => _error = e.toString().replaceFirst('Exception: ', ''));
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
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
          l10n.changePasswordTitle,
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
                      Icon(LucideIcons.lock, size: 18, color: theme.colorScheme.foreground),
                      const SizedBox(width: 8),
                      Text(
                        l10n.passwordSectionTitle,
                        style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: theme.colorScheme.foreground),
                      ),
                    ],
                  ),
                  const SizedBox(height: 6),
                  Text(
                    l10n.passwordRequirementDesc,
                    style: TextStyle(fontSize: 13, color: theme.colorScheme.mutedForeground),
                  ),
                  const SizedBox(height: 20),
                  _buildField(theme, l10n.currentPassword, _currentCtrl, _obscureCurrent, () {
                    setState(() => _obscureCurrent = !_obscureCurrent);
                  }),
                  const SizedBox(height: 16),
                  _buildField(theme, l10n.newPassword, _newCtrl, _obscureNew, () {
                    setState(() => _obscureNew = !_obscureNew);
                  }),
                  if (_hasNewText)
                    Padding(
                      padding: const EdgeInsets.only(top: 8),
                      child: Column(
                        children: [
                          _validationRow(theme, l10n.minChars, _hasMinLength),
                          const SizedBox(height: 4),
                          _validationRow(theme, l10n.oneNumber, _hasNumber),
                          const SizedBox(height: 4),
                          _validationRow(theme, l10n.oneSpecial, _hasSpecialChar),
                        ],
                      ),
                    ),
                  const SizedBox(height: 16),
                  _buildField(theme, l10n.confirmPassword, _confirmCtrl, _obscureConfirm, () {
                    setState(() => _obscureConfirm = !_obscureConfirm);
                  }),
                  if (_newCtrl.text.isNotEmpty && _confirmCtrl.text.isNotEmpty && _newCtrl.text != _confirmCtrl.text)
                    Padding(
                      padding: const EdgeInsets.only(top: 8),
                      child: Row(
                        children: [
                          Icon(LucideIcons.alertCircle, size: 14, color: theme.colorScheme.destructive),
                          const SizedBox(width: 6),
                          Text(
                            l10n.passwordsMismatch,
                            style: TextStyle(fontSize: 13, color: theme.colorScheme.destructive),
                          ),
                        ],
                      ),
                    ),
                  if (_error != null)
                    Padding(
                      padding: const EdgeInsets.only(top: 8),
                      child: Row(
                        children: [
                          Icon(LucideIcons.alertCircle, size: 14, color: theme.colorScheme.destructive),
                          const SizedBox(width: 6),
                          Expanded(
                            child: Text(
                              _error!,
                              style: TextStyle(fontSize: 13, color: theme.colorScheme.destructive),
                            ),
                          ),
                        ],
                      ),
                    ),
                ],
              ),
            ),
            const SizedBox(height: 24),
            SizedBox(
              width: double.infinity,
              height: 52,
              child: ElevatedButton(
                onPressed: _isFormValid && !_isLoading ? _handleSave : null,
                style: ElevatedButton.styleFrom(
                  backgroundColor: theme.colorScheme.primary,
                  foregroundColor: theme.colorScheme.primaryForeground,
                  disabledBackgroundColor: theme.colorScheme.muted,
                  elevation: 0,
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                ),
                child: _isLoading
                    ? SizedBox(
                        height: 20,
                        width: 20,
                        child: CircularProgressIndicator(
                          strokeWidth: 2,
                          color: theme.colorScheme.primaryForeground,
                        ),
                      )
                    : Text(l10n.saveButton, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _validationRow(ShadThemeData theme, String text, bool valid) {
    return Row(
      children: [
        Icon(
          valid ? LucideIcons.checkCircle : LucideIcons.circle,
          size: 14,
          color: valid ? const Color(0xFF10B981) : theme.colorScheme.mutedForeground,
        ),
        const SizedBox(width: 6),
        Text(
          text,
          style: TextStyle(
            fontSize: 12,
            color: valid ? const Color(0xFF10B981) : theme.colorScheme.mutedForeground,
          ),
        ),
      ],
    );
  }

  Widget _buildField(ShadThemeData theme, String label, TextEditingController ctrl, bool obscure, VoidCallback toggle) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label, style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600, color: theme.colorScheme.foreground)),
        const SizedBox(height: 8),
        ShadInput(
          controller: ctrl,
          obscureText: obscure,
          placeholder: const Text(''),
          onChanged: (_) => setState(() {}),
          trailing: GestureDetector(
            onTap: toggle,
            child: Icon(
              obscure ? LucideIcons.eyeOff : LucideIcons.eye,
              size: 18,
              color: theme.colorScheme.mutedForeground,
            ),
          ),
        ),
      ],
    );
  }
}
