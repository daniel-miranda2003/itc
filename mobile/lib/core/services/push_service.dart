import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter/material.dart';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:get_it/get_it.dart';
import 'package:mobile_app/features/estudiantes/domain/repositories/estudiante_repository.dart';

class PushNotificationService {
  final _messaging = FirebaseMessaging.instance;
  final _localNotifications = FlutterLocalNotificationsPlugin();

  String? _token;
  String? get token => _token;

  static const _channel = AndroidNotificationChannel(
    'high_importance_channel',
    'Notificaciones Importantes',
    description: 'Canal para notificaciones de alerta en primer plano',
    importance: Importance.max,
  );

  Future<void> inicializar() async {
    await _configurarNotificacionesLocales();
    await _solicitarPermisos();
    await _registrarToken();
    _configurarListeners();
    await _verificarMensajeInicial();
  }

  Future<void> _configurarNotificacionesLocales() async {
    const androidSettings = AndroidInitializationSettings('@mipmap/ic_launcher');
    const iosSettings = DarwinInitializationSettings();
    const initSettings = InitializationSettings(
      android: androidSettings,
      iOS: iosSettings,
    );

    await _localNotifications.initialize(
      initSettings,
      onDidReceiveNotificationResponse: (response) {
        if (response.payload == 'riesgo_academico') {
          _navegarARendimiento();
        }
      },
    );

    final androidPlugin = _localNotifications.resolvePlatformSpecificImplementation<
        AndroidFlutterLocalNotificationsPlugin>();
    if (androidPlugin != null) {
      await androidPlugin.createNotificationChannel(_channel);
    }

    await FirebaseMessaging.instance.setForegroundNotificationPresentationOptions(
      alert: true,
      badge: true,
      sound: true,
    );
  }

  Future<void> _solicitarPermisos() async {
    final settings = await _messaging.requestPermission(
      alert: true,
      badge: true,
      sound: true,
      provisional: false,
    );

    if (settings.authorizationStatus == AuthorizationStatus.denied) {
      debugPrint('[PushService] Permiso de notificaciones denegado');
    }
  }

  Future<void> _registrarToken() async {
    _token = await _messaging.getToken();
    if (_token == null) return;

    final repo = GetIt.instance<EstudianteRepository>();

    try {
      await repo.registrarTokenFcm(_token!);
      debugPrint('[PushService] Token FCM registrado en backend');
    } catch (e) {
      debugPrint('[PushService] Error al registrar token: $e');
    }

    _messaging.onTokenRefresh.listen((nuevoToken) {
      _token = nuevoToken;
      try {
        repo.registrarTokenFcm(nuevoToken);
      } catch (_) {}
    });
  }

  void _configurarListeners() {
    FirebaseMessaging.onMessage.listen(_manejarMensajeEnForeground);
    FirebaseMessaging.onMessageOpenedApp.listen(_manejarAperturaNotificacion);
  }

  Future<void> _verificarMensajeInicial() async {
    final initialMessage = await _messaging.getInitialMessage();
    if (initialMessage != null) {
      _manejarAperturaNotificacion(initialMessage);
    }
  }

  Future<void> _manejarMensajeEnForeground(RemoteMessage message) async {
    final notification = message.notification;
    if (notification == null) return;

    debugPrint(
      '[PushService] Foreground: ${notification.title} — ${notification.body}',
    );

    const androidDetails = AndroidNotificationDetails(
      'high_importance_channel',
      'Notificaciones Importantes',
      channelDescription: 'Canal para notificaciones de alerta en primer plano',
      importance: Importance.max,
      priority: Priority.high,
      icon: '@mipmap/ic_launcher',
    );
    const iosDetails = DarwinNotificationDetails(
      presentAlert: true,
      presentBadge: true,
      presentSound: true,
    );
    const notificationDetails = NotificationDetails(
      android: androidDetails,
      iOS: iosDetails,
    );

    final tipo = message.data['tipo'] as String?;

    await _localNotifications.show(
      notification.hashCode,
      notification.title,
      notification.body,
      notificationDetails,
      payload: tipo,
    );
  }

  void _manejarAperturaNotificacion(RemoteMessage message) {
    final tipo = message.data['tipo'] as String?;
    if (tipo == 'riesgo_academico') {
      _navegarARendimiento();
    }
  }

  void _navegarARendimiento() {
    final navigator = GetIt.instance<GlobalKey<NavigatorState>>();
    navigator.currentState?.pushReplacementNamed('/rendimiento');
  }
}
