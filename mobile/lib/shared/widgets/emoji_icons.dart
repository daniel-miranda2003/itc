import 'dart:math' as math;
import 'package:flutter/material.dart';

class EmojiIcons {
  static Widget success({double size = 28, Color color = Colors.white}) => _SuccessIcon(size: size, color: color);
  static Widget error({double size = 28, Color color = Colors.white}) => _ErrorIcon(size: size, color: color);
  static Widget warning({double size = 28, Color color = Colors.white}) => _WarningIcon(size: size, color: color);
  static Widget info({double size = 28, Color color = Colors.white}) => _InfoIcon(size: size, color: color);
  static Widget courses({double size = 28, Color color = Colors.white}) => _CoursesIcon(size: size, color: color);
  static Widget grades({double size = 28, Color color = Colors.white}) => _GradesIcon(size: size, color: color);
  static Widget attendance({double size = 28, Color color = Colors.white}) => _AttendanceIcon(size: size, color: color);
  static Widget performance({double size = 28, Color color = Colors.white}) => _PerformanceIcon(size: size, color: color);
}

// === TOAST ICONS ===

class _SuccessIcon extends StatelessWidget {
  final double size;
  final Color color;
  const _SuccessIcon({required this.size, required this.color});

  @override
  Widget build(BuildContext context) {
    return CustomPaint(
      size: Size(size, size),
      painter: _SuccessPainter(color: color),
    );
  }
}

class _SuccessPainter extends CustomPainter {
  final Color color;
  _SuccessPainter({required this.color});

  @override
  void paint(Canvas canvas, Size size) {
    final c = Offset(size.width / 2, size.height / 2);
    final r = size.width / 2;
    canvas.drawCircle(c, r, Paint()..color = color.withValues(alpha: 0.25));
    final p = Paint()..color = color..strokeWidth = size.width * 0.12..strokeCap = StrokeCap.round..style = PaintingStyle.stroke;
    final path = Path()..moveTo(c.dx - r * 0.35, c.dy)..lineTo(c.dx - r * 0.05, c.dy + r * 0.3)..lineTo(c.dx + r * 0.4, c.dy - r * 0.25);
    canvas.drawPath(path, p);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

class _ErrorIcon extends StatelessWidget {
  final double size;
  final Color color;
  const _ErrorIcon({required this.size, required this.color});

  @override
  Widget build(BuildContext context) {
    return CustomPaint(
      size: Size(size, size),
      painter: _ErrorPainter(color: color),
    );
  }
}

class _ErrorPainter extends CustomPainter {
  final Color color;
  _ErrorPainter({required this.color});

  @override
  void paint(Canvas canvas, Size size) {
    final c = Offset(size.width / 2, size.height / 2);
    final r = size.width / 2;
    canvas.drawCircle(c, r, Paint()..color = color.withValues(alpha: 0.25));
    final p = Paint()..color = color..strokeWidth = size.width * 0.12..strokeCap = StrokeCap.round;
    final s = r * 0.28;
    canvas.drawLine(Offset(c.dx - s, c.dy - s), Offset(c.dx + s, c.dy + s), p);
    canvas.drawLine(Offset(c.dx + s, c.dy - s), Offset(c.dx - s, c.dy + s), p);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

class _WarningIcon extends StatelessWidget {
  final double size;
  final Color color;
  const _WarningIcon({required this.size, required this.color});

  @override
  Widget build(BuildContext context) {
    return CustomPaint(
      size: Size(size, size),
      painter: _WarningPainter(color: color),
    );
  }
}

class _WarningPainter extends CustomPainter {
  final Color color;
  _WarningPainter({required this.color});

  @override
  void paint(Canvas canvas, Size size) {
    final c = Offset(size.width / 2, size.height / 2);
    final r = size.width / 2;
    canvas.drawCircle(c, r, Paint()..color = color.withValues(alpha: 0.25));
    final p = Paint()..color = color..strokeWidth = size.width * 0.11..strokeCap = StrokeCap.round;
    canvas.drawLine(Offset(c.dx, c.dy - r * 0.25), Offset(c.dx, c.dy + r * 0.05), p);
    canvas.drawCircle(Offset(c.dx, c.dy + r * 0.25), size.width * 0.055, Paint()..color = color);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

class _InfoIcon extends StatelessWidget {
  final double size;
  final Color color;
  const _InfoIcon({required this.size, required this.color});

  @override
  Widget build(BuildContext context) {
    return CustomPaint(
      size: Size(size, size),
      painter: _InfoPainter(color: color),
    );
  }
}

class _InfoPainter extends CustomPainter {
  final Color color;
  _InfoPainter({required this.color});

  @override
  void paint(Canvas canvas, Size size) {
    final c = Offset(size.width / 2, size.height / 2);
    final r = size.width / 2;
    canvas.drawCircle(c, r, Paint()..color = color.withValues(alpha: 0.25));
    final p = Paint()..color = color..strokeWidth = size.width * 0.11..strokeCap = StrokeCap.round;
    canvas.drawLine(Offset(c.dx, c.dy - r * 0.3), Offset(c.dx, c.dy + r * 0.02), p);
    canvas.drawCircle(Offset(c.dx, c.dy + r * 0.25), size.width * 0.055, Paint()..color = color);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

// === QUICK ACTION ICONS ===

class _CoursesIcon extends StatelessWidget {
  final double size;
  final Color color;
  const _CoursesIcon({required this.size, required this.color});

  @override
  Widget build(BuildContext context) {
    return CustomPaint(
      size: Size(size, size),
      painter: _CoursesPainter(color: color),
    );
  }
}

class _CoursesPainter extends CustomPainter {
  final Color color;
  _CoursesPainter({required this.color});

  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width;
    final h = size.height;
    final c = Offset(w / 2, h / 2);
    canvas.drawCircle(c, w * 0.42, Paint()..color = color.withValues(alpha: 0.12));

    final p = Paint()..color = color..strokeWidth = 2.0..strokeCap = StrokeCap.round..style = PaintingStyle.stroke;
    final book = Path()..moveTo(w * 0.3, h * 0.7)..quadraticBezierTo(w * 0.3, h * 0.35, w * 0.5, h * 0.3)..quadraticBezierTo(w * 0.7, h * 0.35, w * 0.7, h * 0.7);
    canvas.drawPath(book, p);
    canvas.drawLine(Offset(w * 0.5, h * 0.3), Offset(w * 0.5, h * 0.7), p);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

class _GradesIcon extends StatelessWidget {
  final double size;
  final Color color;
  const _GradesIcon({required this.size, required this.color});

  @override
  Widget build(BuildContext context) {
    return CustomPaint(
      size: Size(size, size),
      painter: _GradesPainter(color: color),
    );
  }
}

class _GradesPainter extends CustomPainter {
  final Color color;
  _GradesPainter({required this.color});

  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width;
    final h = size.height;
    final c = Offset(w / 2, h / 2);
    canvas.drawCircle(c, w * 0.42, Paint()..color = color.withValues(alpha: 0.12));

    final p = Paint()..color = color..strokeWidth = 2.0..strokeCap = StrokeCap.round..style = PaintingStyle.stroke;
    canvas.drawRRect(RRect.fromRectAndRadius(Rect.fromLTWH(w * 0.28, h * 0.25, w * 0.44, h * 0.5), const Radius.circular(3)), p);

    final star = Path();
    final cx = w * 0.5;
    final cy = h * 0.5;
    final r = w * 0.14;
    for (var i = 0; i < 5; i++) {
      final angle = (i * 4 * math.pi / 5) - math.pi / 2;
      final px = cx + r * (i.isEven ? 1.0 : 0.5) * math.cos(angle);
      final py = cy + r * (i.isEven ? 1.0 : 0.5) * math.sin(angle);
      if (i == 0) {
        star.moveTo(px, py);
      } else {
        star.lineTo(px, py);
      }
    }
    star.close();
    canvas.drawPath(star, p);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

class _AttendanceIcon extends StatelessWidget {
  final double size;
  final Color color;
  const _AttendanceIcon({required this.size, required this.color});

  @override
  Widget build(BuildContext context) {
    return CustomPaint(
      size: Size(size, size),
      painter: _AttendancePainter(color: color),
    );
  }
}

class _AttendancePainter extends CustomPainter {
  final Color color;
  _AttendancePainter({required this.color});

  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width;
    final h = size.height;
    final c = Offset(w / 2, h / 2);
    canvas.drawCircle(c, w * 0.42, Paint()..color = color.withValues(alpha: 0.12));

    final p = Paint()..color = color..strokeWidth = 2.2..strokeCap = StrokeCap.round..style = PaintingStyle.stroke;
    canvas.drawRRect(RRect.fromRectAndRadius(Rect.fromLTWH(w * 0.25, h * 0.28, w * 0.5, h * 0.44), const Radius.circular(3)), p);
    canvas.drawLine(Offset(w * 0.25, h * 0.42), Offset(w * 0.75, h * 0.42), p);

    final check = Path()..moveTo(w * 0.38, h * 0.56)..lineTo(w * 0.48, h * 0.65)..lineTo(w * 0.65, h * 0.48);
    canvas.drawPath(check, p);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

class _PerformanceIcon extends StatelessWidget {
  final double size;
  final Color color;
  const _PerformanceIcon({required this.size, required this.color});

  @override
  Widget build(BuildContext context) {
    return CustomPaint(
      size: Size(size, size),
      painter: _PerformancePainter(color: color),
    );
  }
}

class _PerformancePainter extends CustomPainter {
  final Color color;
  _PerformancePainter({required this.color});

  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width;
    final h = size.height;
    final c = Offset(w / 2, h / 2);
    canvas.drawCircle(c, w * 0.42, Paint()..color = color.withValues(alpha: 0.12));

    final p = Paint()..color = color..strokeWidth = 2.2..strokeCap = StrokeCap.round..style = PaintingStyle.stroke;
    canvas.drawLine(Offset(w * 0.25, h * 0.7), Offset(w * 0.25, h * 0.5), p);
    canvas.drawLine(Offset(w * 0.4, h * 0.7), Offset(w * 0.4, h * 0.38), p);
    canvas.drawLine(Offset(w * 0.55, h * 0.7), Offset(w * 0.55, h * 0.45), p);
    canvas.drawLine(Offset(w * 0.7, h * 0.7), Offset(w * 0.7, h * 0.3), p);

    final trend = Path()..moveTo(w * 0.25, h * 0.5)..lineTo(w * 0.4, h * 0.38)..lineTo(w * 0.55, h * 0.45)..lineTo(w * 0.7, h * 0.3);
    canvas.drawPath(trend, p);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
