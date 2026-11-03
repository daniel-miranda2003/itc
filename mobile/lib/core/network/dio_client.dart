import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:mobile_app/core/storage/storage_service.dart';
import 'package:mobile_app/core/network/api_config.dart';
import 'package:get_it/get_it.dart';

class DioClient {
  static const _refreshPath = '/mobile/estudiantes/actualizar-token';
  static const _refreshGuard = '/actualizar-token';
  static const _loginRoute = '/login';
  static const _retryKey = 'auth_retry';

  late final Dio _dio;
  late final Dio _refreshDio;
  Future<bool>? _refreshInFlight;

  DioClient() {
    BaseOptions buildOptions() {
      return BaseOptions(
        baseUrl: ApiConfig.baseUrl,
        connectTimeout: const Duration(seconds: 30),
        receiveTimeout: const Duration(seconds: 30),
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      );
    }

    _dio = Dio(buildOptions());
    _refreshDio = Dio(buildOptions());

    _dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) async {
          try {
            final storage = GetIt.instance<StorageService>();
            final token = await storage.getAccessToken();
            if (token != null && token.isNotEmpty) {
              options.headers['Authorization'] = 'Bearer $token';
            }
          } catch (_) {}
          return handler.next(options);
        },
        onResponse: (response, handler) {
          return handler.next(response);
        },
        onError: (error, handler) async {
          if (error.response?.statusCode != 401) {
            return handler.next(error);
          }
          if (error.requestOptions.path.contains(_refreshGuard)) {
            return handler.next(error);
          }
          if (error.requestOptions.extra[_retryKey] == true) {
            await _forceLogout();
            return handler.next(error);
          }
          final refreshed = await _refreshTokens();
          if (!refreshed) {
            await _forceLogout();
            return handler.next(error);
          }
          try {
            final storage = GetIt.instance<StorageService>();
            final token = await storage.getAccessToken();
            if (token == null || token.isEmpty) {
              return handler.next(error);
            }
            error.requestOptions.headers['Authorization'] = 'Bearer $token';
            error.requestOptions.extra[_retryKey] = true;
            final response = await _dio.fetch(error.requestOptions);
            return handler.resolve(response);
          } catch (_) {
            return handler.next(error);
          }
        },
      ),
    );
  }

  Dio get dio => _dio;

  Future<bool> _refreshTokens() {
    _refreshInFlight ??= _doRefresh().whenComplete(() {
      _refreshInFlight = null;
    });
    return _refreshInFlight!;
  }

  Future<bool> _doRefresh() async {
    try {
      final storage = GetIt.instance<StorageService>();
      final refreshToken = await storage.getRefreshToken();
      if (refreshToken == null || refreshToken.isEmpty) {
        return false;
      }
      final response = await _refreshDio.post(
        _refreshPath,
        data: {'refreshToken': refreshToken},
      );
      if (response.statusCode != 200) {
        return false;
      }
      final body = response.data;
      if (body is! Map<String, dynamic>) {
        return false;
      }
      final data = body['data'];
      if (data is! Map<String, dynamic>) {
        return false;
      }
      final accessToken = data['accessToken'];
      final newRefreshToken = data['refreshToken'];
      if (accessToken is! String || accessToken.isEmpty) {
        return false;
      }
      if (newRefreshToken is! String || newRefreshToken.isEmpty) {
        return false;
      }
      await storage.saveTokens(
        accessToken: accessToken,
        refreshToken: newRefreshToken,
      );
      return true;
    } catch (_) {
      return false;
    }
  }

  Future<void> _forceLogout() async {
    try {
      await GetIt.instance<StorageService>().clearAll();
    } catch (_) {}
    try {
      GetIt.instance<GlobalKey<NavigatorState>>()
          .currentState
          ?.pushNamedAndRemoveUntil(_loginRoute, (route) => false);
    } catch (_) {}
  }
}
