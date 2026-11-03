import 'package:flutter/material.dart';

class ThemeAwareLogo extends StatelessWidget {
  const ThemeAwareLogo({super.key, this.height = 80});

  final double height;

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final logoPath = isDark
        ? 'assets/images/logos/logo-light-itc.webp'
        : 'assets/images/logos/logo-dark-itc.webp';

    return Image.asset(
      logoPath,
      height: height,
      fit: BoxFit.contain,
    );
  }
}
