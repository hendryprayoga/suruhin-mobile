part of 'app_pages.dart';

abstract class Routes {
  static const SPLASH = _Paths.SPLASH;
  static const LOGIN = _Paths.LOGIN;
  static const REGISTER = _Paths.REGISTER;
  static const HOME = _Paths.HOME;
  static const CATEGORIES = _Paths.CATEGORIES;
  static const PROVIDERS = _Paths.PROVIDERS;
  static const PROVIDER_DETAIL = _Paths.PROVIDER_DETAIL;
  static const CREATE_ORDER = _Paths.CREATE_ORDER;
  static const ORDER_DETAIL = _Paths.ORDER_DETAIL;
  static const CHAT = _Paths.CHAT;
  static const PROFILE = _Paths.PROFILE;
}

abstract class _Paths {
  static const SPLASH = '/splash';
  static const LOGIN = '/login';
  static const REGISTER = '/register';
  static const HOME = '/home';
  static const CATEGORIES = '/categories';
  static const PROVIDERS = '/providers';
  static const PROVIDER_DETAIL = '/provider-detail';
  static const CREATE_ORDER = '/create-order';
  static const ORDER_DETAIL = '/order-detail';
  static const CHAT = '/chat';
  static const PROFILE = '/profile';
}
