import 'package:get/get.dart';
import 'package:geolocator/geolocator.dart';
import 'package:suruhin/app/services/api_client.dart';

class ProvidersController extends GetxController {
  final apiClient = ApiClient();

  final providers = <dynamic>[].obs;
  final filteredProviders = <dynamic>[].obs;
  final isLoading = false.obs;
  final searchQuery = ''.obs;
  final selectedRating = Rx<double?>(null);
  final userLocation = Rx<Position?>(null);
  final categoryId = Rx<String?>(null);

  late final arguments = Get.arguments as Map<String, dynamic>?;

  @override
  void onInit() {
    super.onInit();
    categoryId.value = arguments?['categoryId'];
    fetchProviders();
    _getUserLocation();
  }

  Future<void> _getUserLocation() async {
    try {
      final position = await Geolocator.getCurrentPosition(
        desiredAccuracy: LocationAccuracy.high,
      );
      userLocation.value = position;
    } catch (e) {
      Get.snackbar('Warning', 'Tidak bisa akses lokasi: $e');
    }
  }

  Future<void> fetchProviders() async {
    try {
      isLoading.value = true;
      final result = await apiClient.getProviders();
      providers.assignAll(result);
      filteredProviders.assignAll(result);
    } catch (e) {
      Get.snackbar('Error', 'Gagal memuat providers: $e');
    } finally {
      isLoading.value = false;
    }
  }

  void search(String query) {
    searchQuery.value = query;
    _applyFilters();
  }

  void filterByRating(double rating) {
    selectedRating.value = rating;
    _applyFilters();
  }

  void clearFilters() {
    searchQuery.value = '';
    selectedRating.value = null;
    filteredProviders.assignAll(providers);
  }

  void _applyFilters() {
    var filtered = providers.toList();

    // Filter by search query
    if (searchQuery.value.isNotEmpty) {
      filtered = filtered
          .where((provider) =>
              provider['business_name']
                  .toString()
                  .toLowerCase()
                  .contains(searchQuery.value.toLowerCase()) ||
              provider['bio']
                  ?.toString()
                  .toLowerCase()
                  .contains(searchQuery.value.toLowerCase()) ??
              false)
          .toList();
    }

    // Filter by rating
    if (selectedRating.value != null) {
      filtered = filtered
          .where((provider) =>
              (provider['rating'] ?? 0).toDouble() >= selectedRating.value!)
          .toList();
    }

    // Sort by rating (descending)
    filtered.sort((a, b) => (b['rating'] ?? 0).compareTo(a['rating'] ?? 0));

    filteredProviders.assignAll(filtered);
  }

  void viewProviderDetail(dynamic provider) {
    Get.toNamed('/provider-detail', arguments: provider);
  }

  double calculateDistance(double providerLat, double providerLng) {
    if (userLocation.value == null) return 0;

    return Geolocator.distanceBetween(
      userLocation.value!.latitude,
      userLocation.value!.longitude,
      providerLat,
      providerLng,
    ) /
        1000; // Convert to km
  }
}
