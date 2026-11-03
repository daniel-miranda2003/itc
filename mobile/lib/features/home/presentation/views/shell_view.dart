import 'package:flutter/material.dart';
import 'package:get_it/get_it.dart';
import 'package:mobile_app/core/services/push_service.dart';
import 'package:mobile_app/features/home/presentation/view_models/home_view_model.dart';
import 'package:mobile_app/features/home/presentation/views/home_content_view.dart';
import 'package:mobile_app/features/notifications/presentation/views/notifications_view.dart';
import 'package:mobile_app/features/settings/presentation/views/settings_view.dart';
import 'package:mobile_app/shared/widgets/floating_nav_bar.dart';
import 'package:shadcn_ui/shadcn_ui.dart';

class ShellView extends StatefulWidget {
  const ShellView({super.key});

  @override
  State<ShellView> createState() => _ShellViewState();
}

class _ShellViewState extends State<ShellView> {
  final _viewModel = HomeViewModel();

  @override
  void initState() {
    super.initState();
    GetIt.instance<PushNotificationService>().inicializar();
  }

  @override
  void dispose() {
    _viewModel.dispose();
    super.dispose();
  }

  Widget _buildPage(int index) {
    switch (index) {
      case 0:
        return const HomeContentView(key: ValueKey('home'));
      case 1:
        return const NotificationsView(key: ValueKey('notifications'));
      case 2:
        return const SettingsView(key: ValueKey('settings'));
      default:
        return const HomeContentView(key: ValueKey('home'));
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = ShadTheme.of(context);

    return ListenableBuilder(
      listenable: _viewModel,
      builder: (context, _) {
        return Scaffold(
          backgroundColor: theme.colorScheme.background,
          body: Stack(
            children: [
              Positioned.fill(
                child: AnimatedSwitcher(
                  duration: const Duration(milliseconds: 300),
                  switchInCurve: Curves.easeOut,
                  switchOutCurve: Curves.easeIn,
                  transitionBuilder: (child, animation) {
                    return FadeTransition(
                      opacity: animation,
                      child: child,
                    );
                  },
                  child: KeyedSubtree(
                    key: ValueKey(_viewModel.currentIndex),
                    child: _buildPage(_viewModel.currentIndex),
                  ),
                ),
              ),
              FloatingNavBar(
                currentIndex: _viewModel.currentIndex,
                onTap: _viewModel.setTab,
              ),
            ],
          ),
        );
      },
    );
  }
}
