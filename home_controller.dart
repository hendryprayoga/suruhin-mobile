import 'package:get/get.dart';
import 'package:suruhin/app/services/api_client.dart';

class HomeController extends GetxController {
  final apiClient = ApiClient();

  final categories = <dynamic>[].obs;
  final providers = <dynamic>[].obs;
  final isLoading = false.obs;
  final selectedCategory = Rx<dynamic>(null);

  @override
  void onInit() {
    super.onInit();
    fetchCategories();
    fetchProviders();
  }

  Future<void> fetchCategories() async {
    try {
      isLoading.value = true;
      final result = await apiClient.getCategories();
      categories.assignAll(result);
    } catch (e) {
      Get.snackbar('Error', 'Gagal memuat kategori: $e');
    } finally {
      isLoading.value = false;
    }
  }

  Future<void> fetchProviders() async {
    try {
      final result = await apiClient.getProviders();
      providers.assignAll(result);
    } catch (e) {
      Get.snackbar('Error', 'Gagal memuat providers: $e');
    }
  }

  void selectCategory(dynamic category) {
    selectedCategory.value = category;
  }
}
