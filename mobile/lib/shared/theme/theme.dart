import 'package:flutter/widgets.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:shadcn_ui/shadcn_ui.dart';

class AppColorScheme extends ShadColorScheme {
  const AppColorScheme({
    required super.background,
    required super.foreground,
    required super.card,
    required super.cardForeground,
    required super.popover,
    required super.popoverForeground,
    required super.primary,
    required super.primaryForeground,
    required super.secondary,
    required super.secondaryForeground,
    required super.muted,
    required super.mutedForeground,
    required super.accent,
    required super.accentForeground,
    required super.destructive,
    required super.destructiveForeground,
    required super.border,
    required super.input,
    required super.ring,
    required super.selection,
    super.custom,
  });

  const AppColorScheme.light()
    : super(
        background: const Color(0xFFF9FAFB),
        foreground: const Color(0xFF020817),
        card: const Color(0xFFFFFFFF),
        cardForeground: const Color(0xFF020817),
        popover: const Color(0xFFFFFFFF),
        popoverForeground: const Color(0xFF020817),
        primary: const Color(0xFF102A43),
        primaryForeground: const Color(0xFFF8FAFC),
        secondary: const Color(0xFFF5F5F5),
        secondaryForeground: const Color(0xFF020817),
        muted: const Color(0xFFF5F5F5),
        mutedForeground: const Color(0xFF737373),
        accent: const Color(0xFFF5F5F5),
        accentForeground: const Color(0xFF020817),
        destructive: const Color(0xFFEF4444),
        destructiveForeground: const Color(0xFFF8FAFC),
        border: const Color(0xFFE5E5E5),
        input: const Color(0xFFE5E5E5),
        ring: const Color(0xFF020817),
        selection: const Color(0xFFD4D4D4),
      );

  const AppColorScheme.dark()
    : super(
        background: const Color(0xFF0F0F0F),
        foreground: const Color(0xFFF8FAFC),
        card: const Color(0xFF1A1A1A),
        cardForeground: const Color(0xFFF8FAFC),
        popover: const Color(0xFF1A1A1A),
        popoverForeground: const Color(0xFFF8FAFC),
        primary: const Color(0xFFF8FAFC),
        primaryForeground: const Color(0xFF0F0F0F),
        secondary: const Color(0xFF262626),
        secondaryForeground: const Color(0xFFF8FAFC),
        muted: const Color(0xFF262626),
        mutedForeground: const Color(0xFFA3A3A3),
        accent: const Color(0xFF262626),
        accentForeground: const Color(0xFFF8FAFC),
        destructive: const Color(0xFFEF4444),
        destructiveForeground: const Color(0xFFF8FAFC),
        border: const Color(0xFF262626),
        input: const Color(0xFF262626),
        ring: const Color(0xFFA3A3A3),
        selection: const Color(0xFF525252),
      );
}

ShadThemeData lightTheme() {
  return ShadThemeData(
    brightness: Brightness.light,
    colorScheme: const AppColorScheme.light(),
    textTheme: ShadTextTheme.fromGoogleFont(GoogleFonts.plusJakartaSans),
  );
}

ShadThemeData darkTheme() {
  return ShadThemeData(
    brightness: Brightness.dark,
    colorScheme: const AppColorScheme.dark(),
    textTheme: ShadTextTheme.fromGoogleFont(GoogleFonts.plusJakartaSans),
  );
}
