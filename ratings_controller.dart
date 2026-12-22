import 'package:get/get.dart';
import 'package:suruhin/app/services/api_client.dart';

class RatingsController extends GetxController {
  final apiClient = ApiClient();

  final ratings = <dynamic>[].obs;
  final isLoading = false.obs;
  final orderId = Rx<String?>(null);
  final providerId = Rx<String?>(null);

  late final arguments = Get.arguments as Map<String, dynamic>;

  @override
  void onInit() {
    super.onInit();
    orderId.value = arguments['order_id'];
    providerId.value = arguments['provider_id'];
    fetchRatings();
  }

  Future<void> fetchRatings() async {
    try {
      isLoading.value = true;
      final response = await apiClient.get(
        '/orders/${orderId.value}/ratings',
      );
      ratings.assignAll(response.data['data'] ?? []);
    } catch (e) {
      Get.snackbar('Error', 'Gagal memuat rating: $e');
    } finally {
      isLoading.value = false;
    }
  }

  Future<bool> submitRating({
    required double rating,
    required String review,
    List<String>? photoUrls,
  }) async {
    try {
      isLoading.value = true;
      final response = await apiClient.post(
        '/orders/${orderId.value}/ratings',
        data: {
          'provider_id': providerId.value,
          'rating': rating,
          'review': review,
          'photo_urls': photoUrls ?? [],
        },
      );

      if (response.statusCode == 201) {
        Get.snackbar('Sukses', 'Rating berhasil dikirim!');
        await fetchRatings();
        return true;
      }
      return false;
    } catch (e) {
      Get.snackbar('Error', 'Gagal mengirim rating: $e');
      return false;
    } finally {
      isLoading.value = false;
    }
  }

  Future<void> updateRating({
    required String ratingId,
    required double rating,
    required String review,
  }) async {
    try {
      isLoading.value = true;
      await apiClient.patch(
        '/ratings/$ratingId',
        data: {
          'rating': rating,
          'review': review,
        },
      );

      Get.snackbar('Sukses', 'Rating berhasil diperbarui!');
      await fetchRatings();
    } catch (e) {
      Get.snackbar('Error', 'Gagal memperbarui rating: $e');
    } finally {
      isLoading.value = false;
    }
  }

  Future<void> deleteRating(String ratingId) async {
    try {
      isLoading.value = true;
      await apiClient.delete('/ratings/$ratingId');
      Get.snackbar('Sukses', 'Rating berhasil dihapus!');
      await fetchRatings();
    } catch (e) {
      Get.snackbar('Error', 'Gagal menghapus rating: $e');
    } finally {
      isLoading.value = false;
    }
  }

  double getAverageRating() {
    if (ratings.isEmpty) return 0;
    double sum = 0;
    for (var rating in ratings) {
      sum += (rating['rating'] ?? 0).toDouble();
    }
    return sum / ratings.length;
  }

  Map<int, int> getRatingDistribution() {
    final distribution = {1: 0, 2: 0, 3: 0, 4: 0, 5: 0};
    for (var rating in ratings) {
      final r = (rating['rating'] ?? 0).toInt();
      distribution[r] = (distribution[r] ?? 0) + 1;
    }
    return distribution;
  }
}
