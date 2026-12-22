import 'package:get/get.dart';
import 'package:suruhin/app/services/api_client.dart';

class AuthController extends GetxController {
  final apiClient = ApiClient();

  final isLoading = false.obs;
  final isAuthenticated = false.obs;
  final errorMessage = ''.obs;
  final currentUser = Rx<Map<String, dynamic>?>(null);

  @override
  void onInit() {
    super.onInit();
    _checkAuthentication();
  }

  Future<void> _checkAuthentication() async {
    final authenticated = await apiClient.isAuthenticated();
    isAuthenticated.value = authenticated;
    if (authenticated) {
      // Could fetch user profile here
    }
  }

  Future<bool> register({
    required String phoneNumber,
    required String email,
    required String password,
    required String role,
  }) async {
    try {
      isLoading.value = true;
      errorMessage.value = '';

      final result = await apiClient.register(
        phoneNumber: phoneNumber,
        email: email,
        password: password,
        role: role,
      );

      if (result['success']) {
        Get.snackbar('Sukses', 'Registrasi berhasil!');
        return true;
      } else {
        errorMessage.value = result['error']?['message'] ?? 'Registrasi gagal';
        return false;
      }
    } catch (e) {
      errorMessage.value = e.toString();
      return false;
    } finally {
      isLoading.value = false;
    }
  }

  Future<bool> login({
    required String phoneNumber,
    required String password,
  }) async {
    try {
      isLoading.value = true;
      errorMessage.value = '';

      final result = await apiClient.login(
        phoneNumber: phoneNumber,
        password: password,
      );

      currentUser.value = result['user'];
      isAuthenticated.value = true;
      Get.snackbar('Sukses', 'Login berhasil!');
      return true;
    } catch (e) {
      errorMessage.value = e.toString();
      return false;
    } finally {
      isLoading.value = false;
    }
  }

  Future<void> logout() async {
    await apiClient.clearToken();
    isAuthenticated.value = false;
    currentUser.value = null;
    Get.offAllNamed('/login');
  }
}
