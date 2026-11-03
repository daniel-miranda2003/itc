import 'package:flutter/material.dart';
import 'package:get_it/get_it.dart';
import 'package:mobile_app/core/storage/storage_service.dart';
import 'package:shadcn_ui/shadcn_ui.dart';

class OnboardingView extends StatefulWidget {
  const OnboardingView({super.key});

  @override
  State<OnboardingView> createState() => _OnboardingViewState();
}

class _OnboardingViewState extends State<OnboardingView> {
  final _pageController = PageController();
  final _pages = <_OnboardingPage>[];
  int _currentPage = 0;

  @override
  void initState() {
    super.initState();
  }

  List<_OnboardingPage> _buildPages(ShadThemeData theme) {
    if (_pages.isNotEmpty) return _pages;
    final isDark = theme.brightness == Brightness.dark;
    final primary = theme.colorScheme.primary;
    _pages.addAll([
      _OnboardingPage(
        illustration: 'assets/undraw/graduation.svg',
        title: 'Tu vida académica\nen un solo lugar',
        subtitle: 'Accede a tus calificaciones, horarios y rendimiento académico desde cualquier lugar.',
        titleColor: isDark ? Colors.white : const Color(0xFF102A43),
        subtitleColor: isDark ? const Color(0xFF94A3B8) : const Color(0xFF64748B),
        primaryColor: primary,
      ),
      _OnboardingPage(
        illustration: 'assets/undraw/schedule.svg',
        title: 'Organiza tu horario\nde clases',
        subtitle: 'Visualiza tus clases del día y mantente al día con tus actividades programadas.',
        titleColor: isDark ? Colors.white : const Color(0xFF102A43),
        subtitleColor: isDark ? const Color(0xFF94A3B8) : const Color(0xFF64748B),
        primaryColor: primary,
      ),
      _OnboardingPage(
        illustration: 'assets/undraw/notifications.svg',
        title: 'No te pierdas\nninguna novedad',
        subtitle: 'Recibe notificaciones importantes sobre tu vida estudiantil al instante.',
        titleColor: isDark ? Colors.white : const Color(0xFF102A43),
        subtitleColor: isDark ? const Color(0xFF94A3B8) : const Color(0xFF64748B),
        primaryColor: primary,
      ),
    ]);
    return _pages;
  }

  @override
  void dispose() {
    _pageController.dispose();
    super.dispose();
  }

  void _onNext() {
    if (_currentPage < _pages.length - 1) {
      _pageController.nextPage(
        duration: const Duration(milliseconds: 400),
        curve: Curves.easeOutCubic,
      );
    }
  }

  Future<void> _onGetStarted() async {
    final storage = GetIt.instance<StorageService>();
    await storage.setOnboardingSeen();
    if (!mounted) return;
    Navigator.pushReplacementNamed(context, '/login');
  }

  void _onSkip() {
    _onGetStarted();
  }

  @override
  Widget build(BuildContext context) {
    final theme = ShadTheme.of(context);
    final isDark = theme.brightness == Brightness.dark;

    final pages = _buildPages(theme);
    return Scaffold(
      backgroundColor: isDark ? const Color(0xFF0F0F0F) : const Color(0xFFF8FAFC),
      body: SafeArea(
        child: Column(
          children: [
            _buildTopBar(pages.length),
            Expanded(
              child: PageView.builder(
                controller: _pageController,
                onPageChanged: (index) => setState(() => _currentPage = index),
                itemCount: pages.length,
                itemBuilder: (context, index) => pages[index],
              ),
            ),
            _buildBottomBar(theme, pages.length),
          ],
        ),
      ),
    );
  }

  Widget _buildTopBar(int pageCount) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(24, 12, 24, 0),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.end,
        children: [
          if (_currentPage < pageCount - 1)
            TextButton(
              onPressed: _onSkip,
              style: TextButton.styleFrom(
                padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 10),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(10),
                ),
              ),
              child: Text(
                'Omitir',
                style: TextStyle(
                  fontSize: 15,
                  fontWeight: FontWeight.w500,
                  color: ShadTheme.of(context).colorScheme.mutedForeground,
                ),
              ),
            )
          else
            const SizedBox.shrink(),
        ],
      ),
    );
  }

  Widget _buildBottomBar(ShadThemeData theme, int pageCount) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(32, 24, 32, 40),
      child: Row(
        children: [
          _buildDotsIndicator(pageCount),
          const SizedBox(width: 24),
          SizedBox(
            height: 52,
            child: ElevatedButton(
              onPressed: _currentPage == pageCount - 1 ? _onGetStarted : _onNext,
              style: ElevatedButton.styleFrom(
                backgroundColor: theme.colorScheme.primary,
                foregroundColor: theme.colorScheme.primaryForeground,
                elevation: 0,
                padding: const EdgeInsets.symmetric(horizontal: 32),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(14),
                ),
              ),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text(
                    _currentPage == _pages.length - 1 ? 'Comenzar' : 'Siguiente',
                    style: const TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                  const SizedBox(width: 8),
                  Icon(
                    _currentPage == _pages.length - 1
                        ? LucideIcons.arrowRightFromLine
                        : LucideIcons.arrowRight,
                    size: 18,
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildDotsIndicator(int pageCount) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: List.generate(pageCount, (index) {
        final isActive = index == _currentPage;
        return AnimatedContainer(
          duration: const Duration(milliseconds: 300),
          curve: Curves.easeOutCubic,
          margin: const EdgeInsets.only(right: 8),
          width: isActive ? 28 : 8,
          height: 8,
          decoration: BoxDecoration(
            color: isActive
                ? ShadTheme.of(context).colorScheme.primary
                : ShadTheme.of(context).colorScheme.mutedForeground.withValues(alpha: 0.25),
            borderRadius: BorderRadius.circular(4),
          ),
        );
      }),
    );
  }
}

class _OnboardingPage extends StatelessWidget {
  final String illustration;
  final String title;
  final String subtitle;
  final Color titleColor;
  final Color subtitleColor;
  final Color primaryColor;

  const _OnboardingPage({
    required this.illustration,
    required this.title,
    required this.subtitle,
    required this.titleColor,
    required this.subtitleColor,
    required this.primaryColor,
  });

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 40),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          const Spacer(flex: 1),
          SvgPicture.asset(
            illustration,
            height: 200,
            colorFilter: ColorFilter.mode(primaryColor.withValues(alpha: 0.5), BlendMode.srcIn),
          ),
          const Spacer(flex: 1),
          Text(
            title,
            textAlign: TextAlign.center,
            style: TextStyle(
              fontSize: 28,
              fontWeight: FontWeight.w700,
              color: titleColor,
              letterSpacing: -0.5,
              height: 1.3,
            ),
          ),
          const SizedBox(height: 16),
          Text(
            subtitle,
            textAlign: TextAlign.center,
            style: TextStyle(
              fontSize: 15,
              color: subtitleColor,
              height: 1.5,
            ),
          ),
          const Spacer(flex: 2),
        ],
      ),
    );
  }
}
