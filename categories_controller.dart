import 'package:get/get.dart';
import 'package:suruhin/app/services/api_client.dart';

class CategoriesController extends GetxController {
  final apiClient = ApiClient();

  final categories = <dynamic>[].obs;
  final filteredCategories = <dynamic>[].obs;
  final isLoading = false.obs;
  final searchQuery = ''.obs;

  @override
  void onInit() {
    super.onInit();
    fetchCategories();
  }

  Future<void> fetchCategories() async {
    try {
      isLoading.value = true;
      final result = await apiClient.getCategories();
      categories.assignAll(result);
      filteredCategories.assignAll(result);
    } catch (e) {
      Get.snackbar('Error', 'Gagal memuat kategori: $e');
    } finally {
      isLoading.value = false;
    }
  }

  void search(String query) {
    searchQuery.value = query;
    if (query.isEmpty) {
      filteredCategories.assignAll(categories);
    } else {
      final filtered = categories
          .where((cat) =>
              cat['name']
                  .toString()
                  .toLowerCase()
                  .contains(query.toLowerCase()) ||
              cat['description']
                  ?.toString()
                  .toLowerCase()
                  .contains(query.toLowerCase()) ??
              false)
          .toList();
      filteredCategories.assignAll(filtered);
    }
  }

  void selectCategory(dynamic category) {
    Get.toNamed('/providers', arguments: {
      'categoryId': category['id'],
      'categoryName': category['name'],
    });
  }
}
