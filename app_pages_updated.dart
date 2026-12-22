import 'package:get/get.dart';
import 'package:suruhin/app/bindings/auth_binding.dart';
import 'package:suruhin/app/bindings/home_binding.dart';
import 'package:suruhin/app/screens/auth/login_screen.dart';
import 'package:suruhin/app/screens/auth/register_screen.dart';
import 'package:suruhin/app/screens/categories/categories_screen.dart';
import 'package:suruhin/app/screens/home/home_screen.dart';
import 'package:suruhin/app/screens/providers/provider_detail_screen.dart';
import 'package:suruhin/app/screens/providers/providers_screen.dart';
import 'package:suruhin/app/screens/splash_screen.dart';

part 'app_routes.dart';

abstract class AppPages {
  static const INITIAL = Routes.SPLASH;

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
    GetPage(
      name: _Paths.CATEGORIES,
      page: () => const CategoriesScreen(),
    ),
    GetPage(
      name: _Paths.PROVIDERS,
      page: () => const ProvidersScreen(),
    ),
    GetPage(
      name: _Paths.PROVIDER_DETAIL,
      page: () => const ProviderDetailScreen(),
    ),
  ];
}
