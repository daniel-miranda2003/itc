import 'package:shared_preferences/shared_preferences.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

class StorageService {
  late final SharedPreferences _prefs;
  late final FlutterSecureStorage _secureStorage;

  static const _keyAccessToken = 'access_token';
  static const _keyRefreshToken = 'refresh_token';
  static const _keyUserEmail = 'user_email';
  static const _keyUserPassword = 'user_password';
  static const _keyRememberMe = 'remember_me';
  static const _keyThemeMode = 'theme_mode';
  static const _keyStudentName = 'student_name';
  static const _keyStudentApellido = 'student_apellido';
  static const _keyStudentSegundoApellido = 'student_segundo_apellido';
  static const _keyStudentCorreo = 'student_correo';
  static const _keyStudentImagen = 'student_imagen';
  static const _keyStudentAppUsuario = 'student_app_usuario';
  static const _keyStudentId = 'student_id';
  static const _keyLanguage = 'app_language';
  static const _keyOnboardingSeen = 'onboarding_seen';
  static const _keyNotifPush = 'notif_push';
  static const _keyNotifEmail = 'notif_email';

  Future<void> init() async {
    _prefs = await SharedPreferences.getInstance();
    _secureStorage = const FlutterSecureStorage(
      aOptions: AndroidOptions(encryptedSharedPreferences: true),
    );
  }

  Future<void> saveTokens({
    required String accessToken,
    required String refreshToken,
  }) async {
    await _secureStorage.write(key: _keyAccessToken, value: accessToken);
    await _secureStorage.write(key: _keyRefreshToken, value: refreshToken);
  }

  Future<void> saveAccessToken(String token) async {
    await _secureStorage.write(key: _keyAccessToken, value: token);
  }

  Future<String?> getAccessToken() async {
    return await _secureStorage.read(key: _keyAccessToken);
  }

  Future<String?> getRefreshToken() async {
    return await _secureStorage.read(key: _keyRefreshToken);
  }

  Future<void> clearTokens() async {
    await _secureStorage.delete(key: _keyAccessToken);
    await _secureStorage.delete(key: _keyRefreshToken);
  }

  Future<void> saveUserEmail(String email) async {
    await _prefs.setString(_keyUserEmail, email);
  }

  String? getUserEmail() {
    return _prefs.getString(_keyUserEmail);
  }

  Future<void> saveUserPassword(String password) async {
    await _prefs.setString(_keyUserPassword, password);
  }

  String? getUserPassword() {
    return _prefs.getString(_keyUserPassword);
  }

  Future<void> removeUserPassword() async {
    await _prefs.remove(_keyUserPassword);
  }

  Future<void> setRememberMe(bool value) async {
    await _prefs.setBool(_keyRememberMe, value);
  }

  bool getRememberMe() {
    return _prefs.getBool(_keyRememberMe) ?? false;
  }

  Future<void> setThemeMode(String mode) async {
    await _prefs.setString(_keyThemeMode, mode);
  }

  String getThemeMode() {
    return _prefs.getString(_keyThemeMode) ?? 'system';
  }

  Future<void> saveStudentData({
    required String id,
    required String nombre,
    required String apellido,
    required String segundoApellido,
    String? correo,
    String? imagen,
    String? appUsuario,
  }) async {
    await _prefs.setString(_keyStudentId, id);
    await _prefs.setString(_keyStudentName, nombre);
    await _prefs.setString(_keyStudentApellido, apellido);
    await _prefs.setString(_keyStudentSegundoApellido, segundoApellido);
    if (correo != null) await _prefs.setString(_keyStudentCorreo, correo);
    if (imagen != null) await _prefs.setString(_keyStudentImagen, imagen);
    if (appUsuario != null) await _prefs.setString(_keyStudentAppUsuario, appUsuario);
  }

  Map<String, String?> getStudentData() {
    return {
      'id': _prefs.getString(_keyStudentId),
      'nombre': _prefs.getString(_keyStudentName),
      'apellido': _prefs.getString(_keyStudentApellido),
      'segundoApellido': _prefs.getString(_keyStudentSegundoApellido),
      'correo': _prefs.getString(_keyStudentCorreo),
      'imagen': _prefs.getString(_keyStudentImagen),
      'appUsuario': _prefs.getString(_keyStudentAppUsuario),
    };
  }

  Future<void> setLanguage(String lang) async {
    await _prefs.setString(_keyLanguage, lang);
  }

  String getLanguage() {
    return _prefs.getString(_keyLanguage) ?? 'es';
  }

  Future<bool> setOnboardingSeen() async {
    return await _prefs.setBool(_keyOnboardingSeen, true);
  }

  bool getOnboardingSeen() {
    return _prefs.getBool(_keyOnboardingSeen) ?? false;
  }

  Future<void> setNotifPush(bool value) async {
    await _prefs.setBool(_keyNotifPush, value);
  }

  bool getNotifPush() {
    return _prefs.getBool(_keyNotifPush) ?? true;
  }

  Future<void> setNotifEmail(bool value) async {
    await _prefs.setBool(_keyNotifEmail, value);
  }

  bool getNotifEmail() {
    return _prefs.getBool(_keyNotifEmail) ?? false;
  }

  Future<void> clearAll() async {
    await clearTokens();
    await _prefs.clear();
  }

  Future<void> clearStudentData() async {
    await _prefs.remove(_keyStudentId);
    await _prefs.remove(_keyStudentName);
    await _prefs.remove(_keyStudentApellido);
    await _prefs.remove(_keyStudentSegundoApellido);
    await _prefs.remove(_keyStudentCorreo);
    await _prefs.remove(_keyStudentImagen);
    await _prefs.remove(_keyStudentAppUsuario);
  }
}
