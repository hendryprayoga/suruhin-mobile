import 'package:get/get.dart';
import 'package:suruhin/app/bindings/auth_binding.dart';
import 'package:suruhin/app/bindings/home_binding.dart';
import 'package:suruhin/app/screens/auth/login_screen.dart';
import 'package:suruhin/app/screens/auth/register_screen.dart';
import 'package:suruhin/app/screens/home/home_screen.dart';
import 'package:suruhin/app/screens/splash_screen.dart';

part 'app_routes.dart';

abstract class AppPages {
  static const INITIAL = Routes.SPLASH;
  static const String SPLASH = '/splash';
  static const String LOGIN = '/login';
  static const String REGISTER = '/register';
  static const String HOME = '/home';
  static const String CATEGORIES = '/categories';
  static const String PROVIDERS = '/providers';
  static const String PROVIDER_DETAIL = '/provider-detail';
  static const String CREATE_ORDER = '/create-order';
  static const String ORDER_DETAIL = '/order-detail';
  static const String CHAT = '/chat';
  static const String PROFILE = '/profile';

  static final routes = [
    GetPage(
      name: _Paths.SPLASH,
      page: () => const SplashScreen(),
    ),
    GetPage(
      name: _Paths.LOGIN,
      page: () => const LoginScreen(),
      binding: AuthBinding(),
    ),
    GetPage(
      name: _Paths.REGISTER,
      page: () => const RegisterScreen(),
      binding: AuthBinding(),
    ),
    GetPage(
      name: _Paths.HOME,
      page: () => const HomeScreen(),
      binding: HomeBinding(),
    ),
  ];
}
