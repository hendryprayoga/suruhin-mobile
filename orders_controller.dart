import 'package:get/get.dart';
import 'package:suruhin/app/services/api_client.dart';

class OrdersController extends GetxController {
  final apiClient = ApiClient();

  final orders = <dynamic>[].obs;
  final selectedOrder = Rx<dynamic>(null);
  final isLoading = false.obs;
  final orderStatus = {
    'pending': 'Menunggu Provider',
    'accepted': 'Diterima Provider',
    'in_progress': 'Sedang Dikerjakan',
    'completed': 'Selesai',
    'cancelled': 'Dibatalkan',
  };

  Future<void> createOrder({
    required String providerId,
    required String serviceDescription,
    required String location,
    required double latitude,
    required double longitude,
    required String scheduledDate,
    required String notes,
  }) async {
    try {
      isLoading.value = true;
      final response = await apiClient.post(
        '/orders',
        data: {
          'provider_id': providerId,
          'service_description': serviceDescription,
          'location': location,
          'latitude': latitude,
          'longitude': longitude,
          'scheduled_date': scheduledDate,
          'notes': notes,
          'status': 'pending',
        },
      );

      if (response.statusCode == 201) {
        Get.snackbar('Sukses', 'Order berhasil dibuat!');
        Get.offNamed('/order-detail', arguments: response.data['data']);
      }
    } catch (e) {
      Get.snackbar('Error', 'Gagal membuat order: $e');
    } finally {
      isLoading.value = false;
    }
  }

  Future<void> fetchOrders() async {
    try {
      isLoading.value = true;
      final response = await apiClient.get('/orders');
      orders.assignAll(response.data['data'] ?? []);
    } catch (e) {
      Get.snackbar('Error', 'Gagal memuat orders: $e');
    } finally {
      isLoading.value = false;
    }
  }

  Future<void> fetchOrderDetail(String orderId) async {
    try {
      isLoading.value = true;
      final response = await apiClient.get('/orders/$orderId');
      selectedOrder.value = response.data['data'];
    } catch (e) {
      Get.snackbar('Error', 'Gagal memuat detail order: $e');
    } finally {
      isLoading.value = false;
    }
  }

  Future<void> cancelOrder(String orderId) async {
    try {
      isLoading.value = true;
      final response = await apiClient.patch(
        '/orders/$orderId/cancel',
        data: {'reason': 'Dibatalkan oleh customer'},
      );

      if (response.statusCode == 200) {
        Get.snackbar('Sukses', 'Order dibatalkan');
        selectedOrder.value = response.data['data'];
      }
    } catch (e) {
      Get.snackbar('Error', 'Gagal membatalkan order: $e');
    } finally {
      isLoading.value = false;
    }
  }

  String getStatusLabel(String status) {
    return orderStatus[status] ?? status;
  }

  Color getStatusColor(String status) {
    switch (status) {
      case 'pending':
        return const Color(0xFFF59E0B);
      case 'accepted':
        return const Color(0xFF3B82F6);
      case 'in_progress':
        return const Color(0xFF8B5CF6);
      case 'completed':
        return const Color(0xFF10B981);
      case 'cancelled':
        return const Color(0xFFEF4444);
      default:
        return const Color(0xFF6B7280);
    }
  }
}
