import 'package:flutter/material.dart';
import 'package:get/get.dart';
import 'package:suruhin/app/bindings/initial_binding.dart';
import 'package:suruhin/app/routes/app_pages.dart';
import 'package:suruhin/app/theme/app_theme.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  runApp(
    GetMaterialApp(
      title: 'Suruhin',
      theme: AppTheme.lightTheme,
      darkTheme: AppTheme.darkTheme,
      themeMode: ThemeMode.light,
      initialRoute: AppPages.INITIAL,
      getPages: AppPages.routes,
      initialBinding: InitialBinding(),
      enableLog: false,
    ),
  );
}
