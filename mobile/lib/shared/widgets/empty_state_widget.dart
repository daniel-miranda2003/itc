import 'package:flutter/material.dart';
import 'package:shadcn_ui/shadcn_ui.dart';

class EmptyStateWidget extends StatelessWidget {
  final String message;
  final String? subtitle;
  final String illustration;
  final double height;
  final EdgeInsetsGeometry? padding;

  const EmptyStateWidget({
    super.key,
    required this.message,
    this.subtitle,
    this.illustration = 'assets/undraw/no_data.svg',
    this.height = 200,
    this.padding,
  });

  @override
  Widget build(BuildContext context) {
    final theme = ShadTheme.of(context);

    return Center(
      child: Padding(
        padding: padding ?? const EdgeInsets.symmetric(horizontal: 40),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            SvgPicture.asset(
              illustration,
              height: height,
              colorFilter: ColorFilter.mode(theme.colorScheme.primary.withValues(alpha: 0.6), BlendMode.srcIn),
            ),
            const SizedBox(height: 16),
            Text(
              message,
              textAlign: TextAlign.center,
              style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600, color: theme.colorScheme.foreground),
            ),
            if (subtitle != null) ...[
              const SizedBox(height: 8),
              Text(
                subtitle!,
                textAlign: TextAlign.center,
                style: TextStyle(fontSize: 13, color: theme.colorScheme.mutedForeground),
              ),
            ],
          ],
        ),
      ),
    );
  }
}
