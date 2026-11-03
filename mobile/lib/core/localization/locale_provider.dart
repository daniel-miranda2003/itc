import 'package:flutter/material.dart';
import 'package:mobile_app/core/storage/storage_service.dart';

class LocaleProvider extends ChangeNotifier {
  final StorageService _storage;
  late Locale _locale;

  LocaleProvider(this._storage) {
    _locale = Locale(_storage.getLanguage());
  }

  Locale get locale => _locale;
  String get languageCode => _locale.languageCode;

  Future<void> setLanguage(String lang) async {
    await _storage.setLanguage(lang);
    _locale = Locale(lang);
    notifyListeners();
  }
}
