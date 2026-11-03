import 'package:flutter/material.dart';
import 'package:mobile_app/shared/widgets/emoji_icons.dart';

enum ToastType { success, error, warning, info }

class AppToast {
  static OverlayEntry? _currentEntry;

  static void show(BuildContext context, String message, {ToastType type = ToastType.info}) {
    _safeRemove();

    final colors = _getColors(type);
    final icon = _getIcon(type);

    _currentEntry = OverlayEntry(
      builder: (context) => _ToastWidget(
        message: message,
        colors: colors,
        icon: icon,
        onDismiss: _safeRemove,
      ),
    );

    Overlay.of(context).insert(_currentEntry!);

    Future.delayed(const Duration(seconds: 3), _safeRemove);
  }

  static void _safeRemove() {
    final entry = _currentEntry;
    if (entry != null && entry.mounted) {
      entry.remove();
    }
    _currentEntry = null;
  }

  static _ToastColors _getColors(ToastType type) {
    switch (type) {
      case ToastType.success:
        return _ToastColors(bg: const Color(0xFF16A34A), border: const Color(0xFF15803D));
      case ToastType.error:
        return _ToastColors(bg: const Color(0xFFDC2626), border: const Color(0xFFB91C1C));
      case ToastType.warning:
        return _ToastColors(bg: const Color(0xFFF59E0B), border: const Color(0xFFD97706));
      case ToastType.info:
        return _ToastColors(bg: const Color(0xFF2563EB), border: const Color(0xFF1D4ED8));
    }
  }

  static Widget _getIcon(ToastType type) {
    switch (type) {
      case ToastType.success:
        return EmojiIcons.success();
      case ToastType.error:
        return EmojiIcons.error();
      case ToastType.warning:
        return EmojiIcons.warning();
      case ToastType.info:
        return EmojiIcons.info();
    }
  }
}

class _ToastColors {
  final Color bg;
  final Color border;
  _ToastColors({required this.bg, required this.border});
}

class _ToastWidget extends StatefulWidget {
  final String message;
  final _ToastColors colors;
  final Widget icon;
  final VoidCallback onDismiss;

  const _ToastWidget({
    required this.message,
    required this.colors,
    required this.icon,
    required this.onDismiss,
  });

  @override
  State<_ToastWidget> createState() => _ToastWidgetState();
}

class _ToastWidgetState extends State<_ToastWidget> with SingleTickerProviderStateMixin {
  late final AnimationController _controller;
  late final Animation<Offset> _slideAnimation;
  late final Animation<double> _fadeAnimation;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(vsync: this, duration: const Duration(milliseconds: 300));
    _slideAnimation = Tween<Offset>(begin: const Offset(0, 1), end: Offset.zero)
        .animate(CurvedAnimation(parent: _controller, curve: Curves.easeOutCubic));
    _fadeAnimation = CurvedAnimation(parent: _controller, curve: Curves.easeOut);
    _controller.forward();
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final bottomPadding = MediaQuery.of(context).padding.bottom;

    return Positioned(
      bottom: bottomPadding + 24,
      left: 16,
      right: 16,
      child: SlideTransition(
        position: _slideAnimation,
        child: FadeTransition(
          opacity: _fadeAnimation,
          child: Material(
            color: Colors.transparent,
            child: GestureDetector(
              onTap: () => _controller.reverse().then((_) => widget.onDismiss()),
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
                decoration: BoxDecoration(
                  color: widget.colors.bg,
                  borderRadius: BorderRadius.circular(14),
                  border: Border.all(color: widget.colors.border),
                  boxShadow: [
                    BoxShadow(
                      color: widget.colors.bg.withValues(alpha: 0.35),
                      blurRadius: 16,
                      offset: const Offset(0, 6),
                    ),
                  ],
                ),
                child: Row(
                  children: [
                    widget.icon,
                    const SizedBox(width: 12),
                    Expanded(
                      child: Text(
                        widget.message,
                        style: const TextStyle(color: Colors.white, fontSize: 14, fontWeight: FontWeight.w500),
                      ),
                    ),
                    Icon(Icons.close_rounded, color: Colors.white.withValues(alpha: 0.7), size: 18),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
