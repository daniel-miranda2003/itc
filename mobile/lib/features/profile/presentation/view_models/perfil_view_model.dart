import 'package:flutter/material.dart';
import 'package:mobile_app/core/storage/storage_service.dart';
import 'package:mobile_app/features/profile/domain/models/contacto_estudiante.dart';
import 'package:mobile_app/features/profile/domain/models/perfil_estudiante.dart';
import 'package:mobile_app/features/profile/domain/use_cases/obtener_perfil_use_case.dart';

class PerfilViewModel extends ChangeNotifier {
  final ObtenerPerfilUseCase obtenerPerfilUseCase;
  final StorageService storageService;

  PerfilViewModel({
    required this.obtenerPerfilUseCase,
    required this.storageService,
  });

  PerfilEstudiante? _perfil;
  PerfilEstudiante? get perfil => _perfil;

  List<ContactoEstudiante> _contactos = [];
  List<ContactoEstudiante> get contactos => _contactos;

  bool _isLoading = true;
  bool get isLoading => _isLoading;

  String? _error;
  String? get error => _error;

  String get iniciales {
    if (_perfil == null) return '??';
    final n = _perfil!.nombre.isNotEmpty ? _perfil!.nombre[0] : '';
    final a = _perfil!.apellido.isNotEmpty ? _perfil!.apellido[0] : '';
    return '$n$a'.toUpperCase();
  }

  String get generoLabel {
    if (_perfil == null) return '';
    switch (_perfil!.genero) {
      case 'MASCULINO':
        return 'Masculino';
      case 'FEMENINO':
        return 'Femenino';
      case 'OTRO':
        return 'Otro';
      default:
        return _perfil!.genero;
    }
  }

  String get fechaNacimientoFormateada {
    if (_perfil?.fechaNacimiento == null) return '—';
    final date = DateTime.tryParse(_perfil!.fechaNacimiento!);
    if (date == null) return _perfil!.fechaNacimiento!;
    const meses = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];
    return '${date.day} de ${meses[date.month - 1]} de ${date.year}';
  }

  String get telefonoFormateado {
    if (_perfil == null) return '';
    final t = _perfil!.telefono;
    if (t.length == 8) {
      return '${t.substring(0, 4)} ${t.substring(4)}';
    }
    return t;
  }

  Future<void> load() async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      _perfil = await obtenerPerfilUseCase.getPerfil();
      _contactos = await obtenerPerfilUseCase.getContactos();
    } catch (e) {
      _error = 'No se pudo cargar el perfil';
      _perfil = _buildFromLocal();
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  PerfilEstudiante? _buildFromLocal() {
    final data = storageService.getStudentData();
    final id = data['id'];
    if (id == null) return null;
    return PerfilEstudiante(
      id: id,
      nombre: data['nombre'] ?? '',
      apellido: data['apellido'] ?? '',
      segundoApellido: data['segundoApellido'] ?? '',
      correo: data['correo'],
      telefono: '',
      genero: '',
      imagen: data['imagen'],
      appUsuario: data['appUsuario'],
    );
  }
}
