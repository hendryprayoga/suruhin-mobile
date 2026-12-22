import 'package:get/get.dart';
import 'package:web_socket_channel/web_socket_channel.dart';
import 'package:web_socket_channel/status.dart' as status;

class ChatController extends GetxController {
  late WebSocketChannel channel;

  final messages = <ChatMessage>[].obs;
  final isConnected = false.obs;
  final isLoading = false.obs;
  final messageText = ''.obs;

  final providerId = Rx<String?>(null);
  final customerId = Rx<String?>(null);
  final orderId = Rx<String?>(null);

  late final arguments = Get.arguments as Map<String, dynamic>;

  @override
  void onInit() {
    super.onInit();
    providerId.value = arguments['provider_id'];
    customerId.value = arguments['customer_id'];
    orderId.value = arguments['order_id'];

    _connectWebSocket();
  }

  void _connectWebSocket() {
    try {
      // Connect to WebSocket server
      // For local: ws://localhost:3000/chat?orderId=...
      // For production: wss://api.suruhin.com/chat?orderId=...

      final wsUrl = Uri.parse(
        'ws://localhost:3000/chat?orderId=${orderId.value}',
      );

      channel = WebSocketChannel.connect(wsUrl);
      isConnected.value = true;

      // Listen for messages
      channel.stream.listen(
        (message) {
          final msg = ChatMessage.fromJson(message);
          messages.add(msg);
        },
        onDone: () {
          isConnected.value = false;
        },
        onError: (error) {
          isConnected.value = false;
          Get.snackbar('Error', 'Chat connection lost: $error');
        },
      );
    } catch (e) {
      isConnected.value = false;
      Get.snackbar('Error', 'Failed to connect chat: $e');
    }
  }

  Future<void> sendMessage(String text) async {
    if (text.trim().isEmpty) return;

    try {
      final message = ChatMessage(
        id: DateTime.now().millisecondsSinceEpoch.toString(),
        orderId: orderId.value ?? '',
        senderId: customerId.value ?? '',
        recipientId: providerId.value ?? '',
        content: text,
        timestamp: DateTime.now(),
        isRead: false,
      );

      // Add to local messages immediately
      messages.add(message);
      messageText.value = '';

      // Send to server via WebSocket
      channel.sink.add(message.toJson());
    } catch (e) {
      Get.snackbar('Error', 'Failed to send message: $e');
    }
  }

  void markMessagesAsRead() {
    for (var msg in messages) {
      if (!msg.isRead && msg.recipientId == customerId.value) {
        msg.isRead = true;
      }
    }
    messages.refresh();
  }

  @override
  void onClose() {
    channel.sink.close(status.goingAway);
    super.onClose();
  }
}

class ChatMessage {
  final String id;
  final String orderId;
  final String senderId;
  final String recipientId;
  final String content;
  final DateTime timestamp;
  bool isRead;

  ChatMessage({
    required this.id,
    required this.orderId,
    required this.senderId,
    required this.recipientId,
    required this.content,
    required this.timestamp,
    required this.isRead,
  });

  factory ChatMessage.fromJson(dynamic json) {
    return ChatMessage(
      id: json['id'] ?? '',
      orderId: json['order_id'] ?? '',
      senderId: json['sender_id'] ?? '',
      recipientId: json['recipient_id'] ?? '',
      content: json['content'] ?? '',
      timestamp: DateTime.parse(json['timestamp'] ?? DateTime.now().toIso8601String()),
      isRead: json['is_read'] ?? false,
    );
  }

  String toJson() {
    return '''{
      "id": "$id",
      "order_id": "$orderId",
      "sender_id": "$senderId",
      "recipient_id": "$recipientId",
      "content": "$content",
      "timestamp": "${timestamp.toIso8601String()}",
      "is_read": $isRead
    }''';
  }
}
