import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:shadcn_ui/shadcn_ui.dart';

class MfaCodeInput extends StatelessWidget {
  const MfaCodeInput({
    super.key,
    required this.onChanged,
    this.enabled = true,
    this.hasError = false,
  });

  final ValueChanged<String> onChanged;
  final bool enabled;
  final bool hasError;

  static const _slotRadius = BorderRadius.all(Radius.circular(12));

  @override
  Widget build(BuildContext context) {
    final theme = ShadTheme.of(context);
    final isDark = theme.brightness == Brightness.dark;

    final Color borderColor = hasError
        ? theme.colorScheme.destructive
        : isDark
            ? const Color(0xFF525252)
            : const Color(0xFF94A3B8);
    final Color fillColor = isDark
        ? const Color(0xFF262626)
        : const Color(0xFFF1F5F9);
    final Color focusedColor =
        hasError ? theme.colorScheme.destructive : theme.colorScheme.primary;

    final slotDecoration = ShadDecoration(
      color: fillColor,
      border: ShadBorder.all(
        color: borderColor,
        width: 1.5,
        radius: _slotRadius,
      ),
      focusedBorder: ShadBorder.all(
        color: focusedColor,
        width: 2,
        radius: _slotRadius,
      ),
      errorBorder: ShadBorder.all(
        color: theme.colorScheme.destructive,
        width: 1.5,
        radius: _slotRadius,
      ),
      disableSecondaryBorder: true,
    );

    return ShadInputOTP(
      maxLength: 6,
      enabled: enabled,
      gap: 8,
      keyboardType: TextInputType.number,
      inputFormatters: [FilteringTextInputFormatter.digitsOnly],
      onChanged: (value) => onChanged(value.trim()),
      children: [
        ShadInputOTPGroup(
          children: List.generate(
            6,
            (index) => ShadInputOTPSlot(
              width: 48,
              height: 56,
              keyboardType: TextInputType.number,
              inputFormatters: [FilteringTextInputFormatter.digitsOnly],
              firstRadius: _slotRadius,
              lastRadius: _slotRadius,
              middleRadius: _slotRadius,
              singleRadius: _slotRadius,
              decoration: slotDecoration,
              style: GoogleFonts.plusJakartaSans(
                fontSize: 20,
                fontWeight: FontWeight.w700,
                color: theme.colorScheme.foreground,
              ),
              textInputAction: index == 5
                  ? TextInputAction.done
                  : TextInputAction.next,
            ),
          ),
        ),
      ],
    );
  }
}
