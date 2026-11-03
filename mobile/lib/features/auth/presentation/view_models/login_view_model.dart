import 'package:flutter/material.dart';
import 'package:mobile_app/core/storage/storage_service.dart';
import 'package:mobile_app/features/auth/domain/use_cases/login_use_case.dart';
import 'package:mobile_app/features/profile/domain/models/estudiante.dart';

class LoginViewModel extends ChangeNotifier {
  final usuarioController = TextEditingController();
  final passwordController = TextEditingController();

  final LoginUseCase loginUseCase;
  final StorageService storageService;

  bool _obscurePassword = true;
  bool get obscurePassword => _obscurePassword;

  bool _rememberMe = false;
  bool get rememberMe => _rememberMe;

  bool _isLoading = false;
  bool get isLoading => _isLoading;

  bool _requiresMfa = false;
  bool get requiresMfa => _requiresMfa;

  String? _tokenTemporal;
  String? get tokenTemporal => _tokenTemporal;

  String? _correoParcial;
  String? get correoParcial => _correoParcial;

  String? _errorMessage;
  String? get errorMessage => _errorMessage;

  Estudiante? _estudianteData;
  Estudiante? get estudianteData => _estudianteData;

  LoginViewModel({
    required this.loginUseCase,
    required this.storageService,
  }) {
    _loadSavedUsuario();
  }

  void _loadSavedUsuario() {
    final savedUsuario = storageService.getUserEmail();
    final savedPassword = storageService.getUserPassword();
    final shouldRemember = storageService.getRememberMe();

    if (shouldRemember && savedUsuario != null) {
      usuarioController.text = savedUsuario;
      _rememberMe = true;
      if (savedPassword != null) {
        passwordController.text = savedPassword;
      }
    }
  }

  @override
  void dispose() {
    usuarioController.dispose();
    passwordController.dispose();
    super.dispose();
  }

  void togglePasswordVisibility() {
    _obscurePassword = !_obscurePassword;
    notifyListeners();
  }

  void toggleRememberMe(bool? value) {
    _rememberMe = value ?? false;
    notifyListeners();
  }

  void clearError() {
    _errorMessage = null;
    notifyListeners();
  }

  void resetMfa() {
    _requiresMfa = false;
    _tokenTemporal = null;
    _correoParcial = null;
    notifyListeners();
  }

  Future<bool> login() async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      final result = await loginUseCase.execute(
        usuario: usuarioController.text.trim(),
        contrasena: passwordController.text,
        rememberMe: _rememberMe,
      );

      if (result.requiresMfa) {
        _requiresMfa = true;
        _tokenTemporal = result.tokenTemporal;
        _correoParcial = result.correoParcial;
        _isLoading = false;
        notifyListeners();
        return false;
      }

      if (result.success) {
        _estudianteData = result.estudiante;
      } else {
        _errorMessage = result.message;
      }

      return result.success;
    } catch (e) {
      _errorMessage = 'Error inesperado. Intenta de nuevo.';
      return false;
    } finally {
      if (!_requiresMfa) {
        _isLoading = false;
        notifyListeners();
      }
    }
  }

  Future<bool> verifyMfaCode(String codigo) async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      final result = await loginUseCase.verificarMfa(
        tokenTemporal: _tokenTemporal!,
        codigo: codigo,
      );

      if (result.success) {
        _estudianteData = result.estudiante;
        _requiresMfa = false;
        _tokenTemporal = null;
        _correoParcial = null;
      } else {
        _errorMessage = result.message;
      }

      return result.success;
    } catch (e) {
      _errorMessage = 'Error inesperado. Intenta de nuevo.';
      return false;
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<String?> resendMfaCode() async {
    try {
      await loginUseCase.reenviarCodigoMfa(tokenTemporal: _tokenTemporal!);
      return null;
    } catch (e) {
      return e is Exception ? e.toString().replaceFirst('Exception: ', '') : 'Error inesperado';
    }
  }

  Future<String?> recoverCredentials(String correo) async {
    try {
      await loginUseCase.recoverCredentials(correo: correo);
      return null;
    } catch (e) {
      return e is Exception ? e.toString().replaceFirst('Exception: ', '') : 'Error inesperado';
    }
  }
}
