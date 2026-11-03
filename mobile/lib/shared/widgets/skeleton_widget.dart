import 'package:flutter/material.dart';
import 'package:shadcn_ui/shadcn_ui.dart';

class Skeleton extends StatelessWidget {
  final double? width;
  final double height;
  final double borderRadius;

  const Skeleton({
    super.key,
    this.width,
    this.height = 16,
    this.borderRadius = 8,
  });

  @override
  Widget build(BuildContext context) {
    final theme = ShadTheme.of(context);
    return Container(
      width: width,
      height: height,
      decoration: BoxDecoration(
        color: theme.colorScheme.muted.withValues(alpha: 0.5),
        borderRadius: BorderRadius.circular(borderRadius),
      ),
    ).animate(onInit: (controller) => controller.repeat())
      .shimmer(
        duration: 1500.ms,
        color: theme.colorScheme.mutedForeground.withValues(alpha: 0.08),
      );
  }
}

class SkeletonCircle extends StatelessWidget {
  final double size;

  const SkeletonCircle({super.key, this.size = 48});

  @override
  Widget build(BuildContext context) {
    final theme = ShadTheme.of(context);
    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        color: theme.colorScheme.muted.withValues(alpha: 0.5),
        shape: BoxShape.circle,
      ),
    ).animate(onInit: (controller) => controller.repeat())
      .shimmer(
        duration: 1500.ms,
        color: theme.colorScheme.mutedForeground.withValues(alpha: 0.08),
      );
  }
}

class ProfileSkeleton extends StatelessWidget {
  const ProfileSkeleton({super.key});

  @override
  Widget build(BuildContext context) {
    final theme = ShadTheme.of(context);
    return SingleChildScrollView(
      padding: const EdgeInsets.all(20),
      child: Column(
        children: [
          const SizedBox(height: 40),
          const SkeletonCircle(size: 96),
          const SizedBox(height: 16),
          const Skeleton(width: 180, height: 22),
          const SizedBox(height: 8),
          const Skeleton(width: 120, height: 14),
          const SizedBox(height: 32),
          _card(theme, [
            _row(const Skeleton(width: 120), const Skeleton(width: 160)),
            const SizedBox(height: 12),
            _row(const Skeleton(width: 80), const Skeleton(width: 200)),
            const SizedBox(height: 12),
            _row(const Skeleton(width: 100), const Skeleton(width: 140)),
            const SizedBox(height: 12),
            _row(const Skeleton(width: 140), const Skeleton(width: 120)),
            const SizedBox(height: 12),
            _row(const Skeleton(width: 90), const Skeleton(width: 170)),
            const SizedBox(height: 12),
            _row(const Skeleton(width: 70), const Skeleton(width: 190)),
          ]),
          const SizedBox(height: 16),
          _card(theme, [
            _row(const Skeleton(width: 160), const Skeleton(width: 100)),
            const SizedBox(height: 12),
            _row(const Skeleton(width: 60), const Skeleton(width: 120)),
          ]),
        ],
      ),
    );
  }

  Widget _card(ShadThemeData theme, List<Widget> children) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: theme.colorScheme.card,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: theme.colorScheme.border),
      ),
      child: Column(children: children),
    );
  }

  Widget _row(Widget left, Widget right) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [left, right],
    );
  }
}

class CursosSkeleton extends StatelessWidget {
  const CursosSkeleton({super.key});

  @override
  Widget build(BuildContext context) {
    final theme = ShadTheme.of(context);
    return ListView.builder(
      padding: const EdgeInsets.all(20),
      itemCount: 4,
      itemBuilder: (_, _) => Container(
        margin: const EdgeInsets.only(bottom: 16),
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: theme.colorScheme.card,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: theme.colorScheme.border),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Row(
              children: [Skeleton(width: 70, height: 22), Spacer(), Skeleton(width: 80, height: 14)],
            ),
            const SizedBox(height: 12),
            const Skeleton(width: 200, height: 20),
            const SizedBox(height: 8),
            const Skeleton(width: 160, height: 14),
            const SizedBox(height: 4),
            const Skeleton(width: 140, height: 14),
            const SizedBox(height: 4),
            const Skeleton(width: 120, height: 14),
            const SizedBox(height: 16),
            const Skeleton(width: 100, height: 14),
            const SizedBox(height: 8),
            ...List.generate(3, (_) => const Padding(
              padding: EdgeInsets.only(bottom: 4),
              child: Row(children: [
                Skeleton(width: 36, height: 18, borderRadius: 6),
                SizedBox(width: 8),
                Skeleton(width: 100, height: 14),
                SizedBox(width: 8),
                Skeleton(width: 60, height: 12),
              ]),
            )),
          ],
        ),
      ),
    );
  }
}

class CalificacionesSkeleton extends StatelessWidget {
  const CalificacionesSkeleton({super.key});

  @override
  Widget build(BuildContext context) {
    final theme = ShadTheme.of(context);
    return ListView.builder(
      padding: const EdgeInsets.all(20),
      itemCount: 3,
      itemBuilder: (_, _) => Container(
        margin: const EdgeInsets.only(bottom: 16),
        decoration: BoxDecoration(
          color: theme.colorScheme.card,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: theme.colorScheme.border),
        ),
        child: Column(
          children: [
            const Padding(
              padding: EdgeInsets.all(16),
              child: Row(
                children: [
                  Expanded(child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [Skeleton(width: 160, height: 18), SizedBox(height: 4), Skeleton(width: 120, height: 12)],
                  )),
                  Skeleton(width: 50, height: 32, borderRadius: 12),
                ],
              ),
            ),
            ...List.generate(3, (_) => const Padding(
              padding: EdgeInsets.symmetric(horizontal: 16, vertical: 10),
              child: Row(children: [
                Skeleton(width: 36, height: 36, borderRadius: 10),
                SizedBox(width: 12),
                Expanded(child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [Skeleton(width: 100, height: 14), SizedBox(height: 2), Skeleton(width: 60, height: 11)],
                )),
                Skeleton(width: 36, height: 18),
              ]),
            )),
            const SizedBox(height: 8),
          ],
        ),
      ),
    );
  }
}

class AsistenciasSkeleton extends StatelessWidget {
  const AsistenciasSkeleton({super.key});

  @override
  Widget build(BuildContext context) {
    final theme = ShadTheme.of(context);
    return ListView.builder(
      padding: const EdgeInsets.all(20),
      itemCount: 3,
      itemBuilder: (_, _) => Container(
        margin: const EdgeInsets.only(bottom: 16),
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: theme.colorScheme.card,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: theme.colorScheme.border),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Row(children: [
              Expanded(child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [Skeleton(width: 160, height: 18), SizedBox(height: 4), Skeleton(width: 120, height: 12)],
              )),
              Column(
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [Skeleton(width: 40, height: 22), SizedBox(height: 2), Skeleton(width: 30, height: 11)],
              ),
            ]),
            const SizedBox(height: 12),
            Row(children: List.generate(4, (_) => const Padding(
              padding: EdgeInsets.only(right: 8),
              child: Skeleton(width: 50, height: 24, borderRadius: 8),
            ))),
          ],
        ),
      ),
    );
  }
}

class RendimientoSkeleton extends StatelessWidget {
  const RendimientoSkeleton({super.key});

  @override
  Widget build(BuildContext context) {
    final theme = ShadTheme.of(context);
    return ListView(
      padding: const EdgeInsets.all(20),
      children: [
        Container(
          width: double.infinity,
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            color: theme.colorScheme.card,
            borderRadius: BorderRadius.circular(20),
            border: Border.all(color: theme.colorScheme.border),
          ),
          child: const Column(children: [
            Skeleton(width: 100, height: 14),
            SizedBox(height: 8),
            Skeleton(width: 80, height: 48),
            SizedBox(height: 16),
            Row(mainAxisAlignment: MainAxisAlignment.center, children: [
              Column(children: [Skeleton(width: 30, height: 24), SizedBox(height: 2), Skeleton(width: 40, height: 12)]),
              SizedBox(width: 32),
              Column(children: [Skeleton(width: 30, height: 24), SizedBox(height: 2), Skeleton(width: 60, height: 12)]),
            ]),
          ]),
        ),
        const SizedBox(height: 24),
        const Skeleton(width: 160, height: 18),
        const SizedBox(height: 12),
        ...List.generate(3, (_) => Container(
          margin: const EdgeInsets.only(bottom: 12),
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: theme.colorScheme.card,
            borderRadius: BorderRadius.circular(16),
            border: Border.all(color: theme.colorScheme.border),
          ),
          child: const Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(children: [
                Expanded(child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [Skeleton(width: 140, height: 16), SizedBox(height: 2), Skeleton(width: 100, height: 11)],
                )),
                Skeleton(width: 40, height: 24, borderRadius: 10),
              ]),
              SizedBox(height: 12),
              Row(children: [
                Skeleton(width: 60, height: 14),
                SizedBox(width: 16),
                Skeleton(width: 40, height: 14),
              ]),
            ],
          ),
        )),
      ],
    );
  }
}
