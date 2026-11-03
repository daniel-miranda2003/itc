import 'package:flutter/material.dart';

class AppLocalizations {
  final Locale locale;

  AppLocalizations(this.locale);

  static AppLocalizations of(BuildContext context) {
    return Localizations.of<AppLocalizations>(context, AppLocalizations)!;
  }

  static final Map<String, Map<String, String>> _strings = {
    'es': {
      // Settings
      'settings': 'Configuración',
      'account': 'Cuenta',
      'preferences': 'Preferencias',
      'about': 'Acerca de',
      'version': 'Versión',
      'help': 'Ayuda',
      'system': 'Sistema',
      'dark': 'Oscuro',
      'light': 'Claro',
      'theme': 'Tema',
      'language': 'Idioma',
      'notifications': 'Notificaciones',
      'profile': 'Perfil',
      'change_password': 'Cambiar contraseña',
      'theme_system': 'Sistema',
      'theme_dark': 'Oscuro',
      'theme_light': 'Claro',

      // Login
      'welcome': 'Bienvenido/a',
      'login_subtitle': 'Inicia sesión para continuar',
      'username_label': 'Usuario',
      'username_hint': 'Ingresa tu usuario',
      'password_label': 'Contraseña',
      'password_hint': 'Ingresa tu contraseña',
      'remember_me': 'Recuérdame',
      'forgot_creds': '¿Olvidaste tus credenciales?',
      'login_button': 'Iniciar Sesión',
      'login_success': 'Inicio de sesión exitoso',
      'mfa_title': 'Verificación en dos pasos',
      'mfa_description': 'Ingresa el código de 6 dígitos enviado a {email}',
      'mfa_verify': 'Verificar',
      'mfa_resend': 'Reenviar código',
      'mfa_code_resent': 'Código reenviado',
      'mfa_enter_code': 'Ingresa un código de 6 dígitos.',
      'mfa_wrong_code': 'Código incorrecto',
      'recover_title': 'Recuperar credenciales',
      'recover_description': 'Ingresa tu correo electrónico registrado y te enviaremos tus credenciales de acceso.',
      'recover_email_hint': 'correo@ejemplo.com',
      'recover_send': 'Enviar',
      'recover_sending': 'Enviando credenciales...',
      'recover_success': 'Credenciales enviadas a tu correo electrónico',
      'mfa_config_title': 'Verificación en dos pasos',
      'mfa_config_subtitle': 'Aumenta la seguridad de tu cuenta requiriendo un código de verificación adicional al iniciar sesión.',
      'mfa_config_label': 'Autenticación de dos factores',
      'mfa_config_enabled': 'Activado - Correo electrónico',
      'mfa_config_disabled': 'Desactivado',
      'mfa_config_loading': 'Cargando...',
      'mfa_config_warning': 'Al iniciar sesión se te enviará un código de 6 dígitos a tu correo electrónico.',
      'mfa_activate_title': 'Activar MFA',
      'mfa_activate_description': 'Se enviará un código de verificación a tu correo{email}.',
      'mfa_activate_send': 'Enviar código',
      'mfa_activate_activate': 'Activar',
      'mfa_activate_success': 'MFA activado correctamente',
      'mfa_activate_code_sent': 'Código enviado a tu correo',
      'mfa_deactivate_title': 'Desactivar MFA',
      'mfa_deactivate_description': 'Ingresa tu contraseña para desactivar la verificación en dos pasos.',
      'mfa_deactivate_password_hint': 'Contraseña actual',
      'mfa_deactivate_deactivate': 'Desactivar',
      'mfa_deactivate_success': 'MFA desactivado correctamente',

      // Home
      'greeting_morning': '¡Buenos días!',
      'greeting_afternoon': '¡Buenas tardes!',
      'greeting_evening': '¡Buenas noches!',
      'student_fallback': 'Estudiante',
      'courses': 'Cursos',
      'grades': 'Calificaciones',
      'attendance': 'Asistencias',
      'performance': 'Rendimiento',
      'quick_actions': 'Acciones rápidas',
      'schedule': 'Horario',
      'no_classes': 'Sin clases programadas para hoy',
      'weekend_message': '¡Es fin de semana! Disfruta tu descanso.',
      'mon': 'Lun',
      'tue': 'Mar',
      'wed': 'Mié',
      'thu': 'Jue',
      'fri': 'Vie',
      'sat': 'Sáb',
      'sun': 'Dom',
      'jan': 'Enero',
      'feb': 'Febrero',
      'mar': 'Marzo',
      'apr': 'Abril',
      'may': 'Mayo',
      'jun': 'Junio',
      'jul': 'Julio',
      'aug': 'Agosto',
      'sep': 'Septiembre',
      'oct': 'Octubre',
      'nov': 'Noviembre',
      'dec': 'Diciembre',

      // Profile
      'profile_title': 'Perfil',
      'error_loading': 'No se pudo cargar el perfil',
      'retry': 'Reintentar',
      'ci': 'Cédula de Identidad',
      'email': 'Correo',
      'phone': 'Teléfono',
      'birth_date': 'Fecha de Nacimiento',
      'birthplace': 'Lugar de Nacimiento',
      'gender': 'Género',
      'personal_info': 'Información Personal',
      'emergency_contacts': 'Contactos de Emergencia',
      'no_contacts': 'No hay contactos registrados',
      'account_section': 'Cuenta',
      'app_username': 'Usuario de app',
      'student_id': 'ID de estudiante',

      // Change Password
      'change_password_title': 'Cambiar contraseña',
      'password_success': 'Contraseña actualizada correctamente',
      'password_section_title': 'Nueva contraseña',
      'password_requirement_desc': 'La contraseña debe cumplir los siguientes requisitos:',
      'current_password': 'Contraseña actual',
      'new_password': 'Nueva contraseña',
      'confirm_password': 'Confirmar nueva contraseña',
      'passwords_mismatch': 'Las contraseñas no coinciden',
      'save_button': 'Guardar cambios',
      'password_placeholder': '••••••••',
      'min_chars': 'Mínimo 6 caracteres',
      'one_number': 'Al menos 1 número',
      'one_special': 'Al menos 1 carácter especial',

      // Notifications Config
      'notif_config_title': 'Notificaciones',
      'notif_config_subtitle': 'Gestiona tus preferencias de notificaciones',
      'notif_push_title': 'Notificaciones push',
      'notif_push_subtitle': 'Alertas de cursos, calificaciones y más',
      'notif_email_title': 'Notificaciones por correo',
      'notif_email_subtitle': 'Recibe resúmenes en tu correo electrónico',

      // Notifications empty
      'no_notifications': 'Sin notificaciones',
      'alerts_here': 'Aquí aparecerán tus alertas',
      'mark_as_read': 'Marcar como leída',
      'mark_all_read': 'Marcar todo como leído',
      'notif_delete': 'Eliminar',
      'notif_just_now': 'Ahora',
      'notif_min_ago': 'hace {min} min',
      'notif_hour_ago': 'hace {hour} h',
      'notif_days_ago': 'hace {days} d',
      'notif_confirm_delete': '¿Eliminar notificación?',
      'notif_confirm_delete_body': 'Esta acción no se puede deshacer.',
      'notif_confirm': 'Eliminar',
      'notif_unread_count': '{count} sin leer',

      // Help
      'help_title': 'Ayuda',
      'need_help': '¿Necesitas ayuda?',
      'help_body': 'Comunícate con la administración del instituto para recibir asistencia.',
      'institution': 'Instituto Tecnico Columbia',
      'address': 'Ubicado en la Avenida 16 de Julio (El Prado) Nro. 1490 Edificio AVENIDA 3er PISO (Frente al Cine Monje Campero lado Banco Unión), La Paz, Bolivia',
      'email_label': 'Correo electrónico',
      'phone_label': 'Teléfono',

      // Logout
      'logout': 'Cerrar sesión',
      'logout_confirm_title': 'Cerrar sesión',
      'logout_confirm_body': '¿Estás seguro de que deseas cerrar sesión?',
      'cancel': 'Cancelar',
      'confirm_logout': 'Sí, cerrar sesión',

      // Language
      'lang_title': 'Idioma',
      'select_language': 'Selecciona tu idioma preferido',
    },
    'en': {
      // Settings
      'settings': 'Settings',
      'account': 'Account',
      'preferences': 'Preferences',
      'about': 'About',
      'version': 'Version',
      'help': 'Help',
      'system': 'System',
      'dark': 'Dark',
      'light': 'Light',
      'theme': 'Theme',
      'language': 'Language',
      'notifications': 'Notifications',
      'profile': 'Profile',
      'change_password': 'Change password',
      'theme_system': 'System',
      'theme_dark': 'Dark',
      'theme_light': 'Light',

      // Login
      'welcome': 'Welcome',
      'login_subtitle': 'Sign in to continue',
      'username_label': 'Username',
      'username_hint': 'Enter your username',
      'password_label': 'Password',
      'password_hint': 'Enter your password',
      'remember_me': 'Remember me',
      'forgot_creds': 'Forgot your credentials?',
      'login_button': 'Sign In',
      'login_success': 'Login successful',
      'mfa_title': 'Two-step verification',
      'mfa_description': 'Enter the 6-digit code sent to {email}',
      'mfa_verify': 'Verify',
      'mfa_resend': 'Resend code',
      'mfa_code_resent': 'Code resent',
      'mfa_enter_code': 'Enter a 6-digit code.',
      'mfa_wrong_code': 'Wrong code',
      'recover_title': 'Recover credentials',
      'recover_description': 'Enter your registered email and we\'ll send you your access credentials.',
      'recover_email_hint': 'email@example.com',
      'recover_send': 'Send',
      'recover_sending': 'Sending credentials...',
      'recover_success': 'Credentials sent to your email',
      'mfa_config_title': 'Two-step verification',
      'mfa_config_subtitle': 'Increase account security by requiring an additional verification code when logging in.',
      'mfa_config_label': 'Two-factor authentication',
      'mfa_config_enabled': 'Enabled - Email',
      'mfa_config_disabled': 'Disabled',
      'mfa_config_loading': 'Loading...',
      'mfa_config_warning': 'When logging in, a 6-digit code will be sent to your email.',
      'mfa_activate_title': 'Enable MFA',
      'mfa_activate_description': 'A verification code will be sent to your email{email}.',
      'mfa_activate_send': 'Send code',
      'mfa_activate_activate': 'Enable',
      'mfa_activate_success': 'MFA enabled successfully',
      'mfa_activate_code_sent': 'Code sent to your email',
      'mfa_deactivate_title': 'Disable MFA',
      'mfa_deactivate_description': 'Enter your password to disable two-step verification.',
      'mfa_deactivate_password_hint': 'Current password',
      'mfa_deactivate_deactivate': 'Disable',
      'mfa_deactivate_success': 'MFA disabled successfully',

      // Home
      'greeting_morning': 'Good morning!',
      'greeting_afternoon': 'Good afternoon!',
      'greeting_evening': 'Good evening!',
      'student_fallback': 'Student',
      'courses': 'Courses',
      'grades': 'Grades',
      'attendance': 'Attendance',
      'performance': 'Performance',
      'quick_actions': 'Quick actions',
      'schedule': 'Schedule',
      'no_classes': 'No classes scheduled for today',
      'weekend_message': 'It\'s the weekend! Enjoy your rest.',
      'mon': 'Mon',
      'tue': 'Tue',
      'wed': 'Wed',
      'thu': 'Thu',
      'fri': 'Fri',
      'sat': 'Sat',
      'sun': 'Sun',
      'jan': 'January',
      'feb': 'February',
      'mar': 'March',
      'apr': 'April',
      'may': 'May',
      'jun': 'June',
      'jul': 'July',
      'aug': 'August',
      'sep': 'September',
      'oct': 'October',
      'nov': 'November',
      'dec': 'December',

      // Profile
      'profile_title': 'Profile',
      'error_loading': 'Could not load profile',
      'retry': 'Retry',
      'ci': 'ID Card',
      'email': 'Email',
      'phone': 'Phone',
      'birth_date': 'Date of Birth',
      'birthplace': 'Place of Birth',
      'gender': 'Gender',
      'personal_info': 'Personal Information',
      'emergency_contacts': 'Emergency Contacts',
      'no_contacts': 'No contacts registered',
      'account_section': 'Account',
      'app_username': 'App username',
      'student_id': 'Student ID',

      // Change Password
      'change_password_title': 'Change password',
      'password_success': 'Password updated successfully',
      'password_section_title': 'New password',
      'password_requirement_desc': 'The password must meet the following requirements:',
      'current_password': 'Current password',
      'new_password': 'New password',
      'confirm_password': 'Confirm new password',
      'passwords_mismatch': 'Passwords do not match',
      'save_button': 'Save changes',
      'password_placeholder': '••••••••',
      'min_chars': 'At least 6 characters',
      'one_number': 'At least 1 number',
      'one_special': 'At least 1 special character',

      // Notifications Config
      'notif_config_title': 'Notifications',
      'notif_config_subtitle': 'Manage your notification preferences',
      'notif_push_title': 'Push notifications',
      'notif_push_subtitle': 'Alerts for courses, grades and more',
      'notif_email_title': 'Email notifications',
      'notif_email_subtitle': 'Receive summaries in your email',

      // Notifications empty
      'no_notifications': 'No notifications',
      'alerts_here': 'Your alerts will appear here',
      'mark_as_read': 'Mark as read',
      'mark_all_read': 'Mark all as read',
      'notif_delete': 'Delete',
      'notif_just_now': 'Just now',
      'notif_min_ago': '{min} min ago',
      'notif_hour_ago': '{hour} h ago',
      'notif_days_ago': '{days} d ago',
      'notif_confirm_delete': 'Delete notification?',
      'notif_confirm_delete_body': 'This action cannot be undone.',
      'notif_confirm': 'Delete',
      'notif_unread_count': '{count} unread',

      // Help
      'help_title': 'Help',
      'need_help': 'Need help?',
      'help_body': 'Contact the institute administration for assistance.',
      'institution': 'Instituto Tecnico Columbia',
      'address': 'Located at Avenida 16 de Julio (El Prado) Nro. 1490 Edificio AVENIDA 3rd Floor (Across from Cine Monje Campero next to Banco Unión), La Paz, Bolivia',
      'email_label': 'Email',
      'phone_label': 'Phone',

      // Logout
      'logout': 'Log out',
      'logout_confirm_title': 'Log out',
      'logout_confirm_body': 'Are you sure you want to log out?',
      'cancel': 'Cancel',
      'confirm_logout': 'Yes, log out',

      // Language
      'lang_title': 'Language',
      'select_language': 'Select your preferred language',
    },
  };

  String _t(String key) => _strings[locale.languageCode]![key]!;

  // Settings
  String get settings => _t('settings');
  String get account => _t('account');
  String get preferences => _t('preferences');
  String get about => _t('about');
  String get version => _t('version');
  String get help => _t('help');
  String get system => _t('system');
  String get dark => _t('dark');
  String get light => _t('light');
  String get theme => _t('theme');
  String get language => _t('language');
  String get notifications => _t('notifications');
  String get profile => _t('profile');
  String get changePassword => _t('change_password');
  String get themeSystem => _t('theme_system');
  String get themeDark => _t('theme_dark');
  String get themeLight => _t('theme_light');

  // Login
  String get welcome => _t('welcome');
  String get loginSubtitle => _t('login_subtitle');
  String get usernameLabel => _t('username_label');
  String get usernameHint => _t('username_hint');
  String get passwordLabel => _t('password_label');
  String get passwordHint => _t('password_hint');
  String get rememberMe => _t('remember_me');
  String get forgotCreds => _t('forgot_creds');
  String get loginButton => _t('login_button');
  String get loginSuccess => _t('login_success');
  String get mfaTitle => _t('mfa_title');
  String mfaDescription(String email) => _t('mfa_description').replaceFirst('{email}', email);
  String get mfaVerify => _t('mfa_verify');
  String get mfaResend => _t('mfa_resend');
  String get mfaCodeResent => _t('mfa_code_resent');
  String get mfaEnterCode => _t('mfa_enter_code');
  String get mfaWrongCode => _t('mfa_wrong_code');
  String get recoverTitle => _t('recover_title');
  String get recoverDescription => _t('recover_description');
  String get recoverEmailHint => _t('recover_email_hint');
  String get recoverSend => _t('recover_send');
  String get recoverSending => _t('recover_sending');
  String get recoverSuccess => _t('recover_success');
  String get mfaConfigTitle => _t('mfa_config_title');
  String get mfaConfigSubtitle => _t('mfa_config_subtitle');
  String get mfaConfigLabel => _t('mfa_config_label');
  String get mfaConfigEnabled => _t('mfa_config_enabled');
  String get mfaConfigDisabled => _t('mfa_config_disabled');
  String get mfaConfigLoading => _t('mfa_config_loading');
  String get mfaConfigWarning => _t('mfa_config_warning');
  String get mfaActivateTitle => _t('mfa_activate_title');
  String mfaActivateDescription(String email) => _t('mfa_activate_description').replaceFirst('{email}', email);
  String get mfaActivateSend => _t('mfa_activate_send');
  String get mfaActivateActivate => _t('mfa_activate_activate');
  String get mfaActivateSuccess => _t('mfa_activate_success');
  String get mfaActivateCodeSent => _t('mfa_activate_code_sent');
  String get mfaDeactivateTitle => _t('mfa_deactivate_title');
  String get mfaDeactivateDescription => _t('mfa_deactivate_description');
  String get mfaDeactivatePasswordHint => _t('mfa_deactivate_password_hint');
  String get mfaDeactivateDeactivate => _t('mfa_deactivate_deactivate');
  String get mfaDeactivateSuccess => _t('mfa_deactivate_success');

  // Home
  String get greetingMorning => _t('greeting_morning');
  String get greetingAfternoon => _t('greeting_afternoon');
  String get greetingEvening => _t('greeting_evening');
  String get studentFallback => _t('student_fallback');
  String get courses => _t('courses');
  String get grades => _t('grades');
  String get attendance => _t('attendance');
  String get performance => _t('performance');
  String get quickActions => _t('quick_actions');
  String get schedule => _t('schedule');
  String get noClasses => _t('no_classes');
  String get weekendMessage => _t('weekend_message');
  String get mon => _t('mon');
  String get tue => _t('tue');
  String get wed => _t('wed');
  String get thu => _t('thu');
  String get fri => _t('fri');
  String get sat => _t('sat');
  String get sun => _t('sun');
  String get jan => _t('jan');
  String get feb => _t('feb');
  String get mar => _t('mar');
  String get apr => _t('apr');
  String get may => _t('may');
  String get jun => _t('jun');
  String get jul => _t('jul');
  String get aug => _t('aug');
  String get sep => _t('sep');
  String get oct => _t('oct');
  String get nov => _t('nov');
  String get dec => _t('dec');

  // Profile
  String get profileTitle => _t('profile_title');
  String get errorLoading => _t('error_loading');
  String get retry => _t('retry');
  String get ci => _t('ci');
  String get email => _t('email');
  String get phone => _t('phone');
  String get birthDate => _t('birth_date');
  String get birthplace => _t('birthplace');
  String get gender => _t('gender');
  String get personalInfo => _t('personal_info');
  String get emergencyContacts => _t('emergency_contacts');
  String get noContacts => _t('no_contacts');
  String get accountSection => _t('account_section');
  String get appUsername => _t('app_username');
  String get studentId => _t('student_id');

  // Change Password
  String get changePasswordTitle => _t('change_password_title');
  String get passwordSuccess => _t('password_success');
  String get passwordSectionTitle => _t('password_section_title');
  String get passwordRequirementDesc => _t('password_requirement_desc');
  String get currentPassword => _t('current_password');
  String get newPassword => _t('new_password');
  String get confirmPassword => _t('confirm_password');
  String get passwordsMismatch => _t('passwords_mismatch');
  String get saveButton => _t('save_button');
  String get passwordPlaceholder => _t('password_placeholder');
  String get minChars => _t('min_chars');
  String get oneNumber => _t('one_number');
  String get oneSpecial => _t('one_special');

  // Notifications Config
  String get notifConfigTitle => _t('notif_config_title');
  String get notifConfigSubtitle => _t('notif_config_subtitle');
  String get notifPushTitle => _t('notif_push_title');
  String get notifPushSubtitle => _t('notif_push_subtitle');
  String get notifEmailTitle => _t('notif_email_title');
  String get notifEmailSubtitle => _t('notif_email_subtitle');

  // Notifications empty
  String get noNotifications => _t('no_notifications');
  String get alertsHere => _t('alerts_here');
  String get markAsRead => _t('mark_as_read');
  String get markAllRead => _t('mark_all_read');
  String get notifDelete => _t('notif_delete');
  String get notifJustNow => _t('notif_just_now');
  String notifMinAgo(int min) => _t('notif_min_ago').replaceFirst('{min}', min.toString());
  String notifHourAgo(int hour) => _t('notif_hour_ago').replaceFirst('{hour}', hour.toString());
  String notifDaysAgo(int days) => _t('notif_days_ago').replaceFirst('{days}', days.toString());
  String get notifConfirmDelete => _t('notif_confirm_delete');
  String get notifConfirmDeleteBody => _t('notif_confirm_delete_body');
  String get notifConfirm => _t('notif_confirm');
  String notifUnreadCount(int count) => _t('notif_unread_count').replaceFirst('{count}', count.toString());

  // Help
  String get helpTitle => _t('help_title');
  String get needHelp => _t('need_help');
  String get helpBody => _t('help_body');
  String get institution => _t('institution');
  String get address => _t('address');
  String get emailLabel => _t('email_label');
  String get phoneLabel => _t('phone_label');

  // Language
  String get langTitle => _t('lang_title');
  String get selectLanguage => _t('select_language');

  // Logout
  String get logout => _t('logout');
  String get logoutConfirmTitle => _t('logout_confirm_title');
  String get logoutConfirmBody => _t('logout_confirm_body');
  String get cancel => _t('cancel');
  String get confirmLogout => _t('confirm_logout');

  // Helpers
  String dayAbbreviation(int weekday) {
    const keys = ['', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
    return _t(keys[weekday]);
  }

  String monthName(int month) {
    const keys = ['', 'jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
    return _t(keys[month]);
  }
}

class AppLocalizationsDelegate
    extends LocalizationsDelegate<AppLocalizations> {
  const AppLocalizationsDelegate();

  @override
  bool isSupported(Locale locale) =>
      ['es', 'en'].contains(locale.languageCode);

  @override
  Future<AppLocalizations> load(Locale locale) async =>
      AppLocalizations(locale);

  @override
  bool shouldReload(AppLocalizationsDelegate old) => false;
}
