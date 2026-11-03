import 'package:flutter/foundation.dart';

class ApiConfig {
  static const _serverPort = 3000;
  static const _apiBaseUrl = String.fromEnvironment('API_BASE_URL');

  static String get baseUrl {
    if (_apiBaseUrl.isNotEmpty) {
      return _apiBaseUrl;
    }

    if (kIsWeb) {
      return 'http://localhost:$_serverPort/api';
    }

    const androidEmulator = 'http://10.0.2.2:$_serverPort/api';
    const localHost = 'http://localhost:$_serverPort/api';

    try {
      if (defaultTargetPlatform == TargetPlatform.android) {
        return androidEmulator;
      }
      if (defaultTargetPlatform == TargetPlatform.iOS ||
          defaultTargetPlatform == TargetPlatform.macOS) {
        return localHost;
      }
      if (defaultTargetPlatform == TargetPlatform.windows ||
          defaultTargetPlatform == TargetPlatform.linux) {
        return localHost;
      }
    } catch (_) {}

    return localHost;
  }
}
