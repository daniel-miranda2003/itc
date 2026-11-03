import 'package:flutter/material.dart';
import 'package:shadcn_ui/shadcn_ui.dart';

class SearchSortBar extends StatelessWidget {
  final TextEditingController controller;
  final bool sortAscending;
  final VoidCallback onToggleSort;
  final String hintText;

  const SearchSortBar({
    super.key,
    required this.controller,
    required this.sortAscending,
    required this.onToggleSort,
    this.hintText = 'Buscar...',
  });

  @override
  Widget build(BuildContext context) {
    final theme = ShadTheme.of(context);

    return Padding(
      padding: const EdgeInsets.fromLTRB(20, 0, 20, 12),
      child: Row(
        children: [
          Expanded(
            child: Container(
              decoration: BoxDecoration(
                color: theme.colorScheme.card,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: theme.colorScheme.border),
              ),
              child: TextField(
                controller: controller,
                style: TextStyle(fontSize: 14, color: theme.colorScheme.foreground),
                decoration: InputDecoration(
                  hintText: hintText,
                  hintStyle: TextStyle(fontSize: 14, color: theme.colorScheme.mutedForeground),
                  prefixIcon: Icon(Icons.search_rounded, size: 20, color: theme.colorScheme.mutedForeground),
                  suffixIcon: controller.text.isNotEmpty
                      ? GestureDetector(
                          onTap: () {
                            controller.clear();
                          },
                          child: Icon(Icons.close_rounded, size: 18, color: theme.colorScheme.mutedForeground),
                        )
                      : null,
                  border: InputBorder.none,
                  contentPadding: const EdgeInsets.symmetric(vertical: 12),
                ),
              ),
            ),
          ),
          const SizedBox(width: 8),
          GestureDetector(
            onTap: onToggleSort,
            child: Container(
              width: 44,
              height: 44,
              decoration: BoxDecoration(
                color: theme.colorScheme.card,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: theme.colorScheme.border),
              ),
              child: Icon(
                sortAscending ? Icons.arrow_upward_rounded : Icons.arrow_downward_rounded,
                size: 20,
                color: theme.colorScheme.mutedForeground,
              ),
            ),
          ),
        ],
      ),
    );
  }
}
