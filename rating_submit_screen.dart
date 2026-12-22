import 'package:flutter/material.dart';
import 'package:flutter_rating_bar/flutter_rating_bar.dart';
import 'package:get/get.dart';
import 'package:image_picker/image_picker.dart';
import 'package:suruhin/app/controllers/ratings_controller.dart';
import 'package:suruhin/app/theme/app_theme.dart';

class RatingSubmitScreen extends StatefulWidget {
  const RatingSubmitScreen({Key? key}) : super(key: key);

  @override
  State<RatingSubmitScreen> createState() => _RatingSubmitScreenState();
}

class _RatingSubmitScreenState extends State<RatingSubmitScreen> {
  final ratingsController = Get.put(RatingsController());
  final reviewController = TextEditingController();
  final imagePicker = ImagePicker();

  double selectedRating = 0;
  List<XFile> selectedImages = [];

  @override
  void dispose() {
    reviewController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Beri Rating'),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () => Get.back(),
        ),
      ),
      body: SingleChildScrollView(
        child: Padding(
          padding: const EdgeInsets.all(24.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Rating Title
              Text(
                'Berapa rating untuk provider ini?',
                style: Theme.of(context).textTheme.titleLarge?.copyWith(
                      fontWeight: FontWeight.bold,
                    ),
              ),
              const SizedBox(height: 24),
              // Star Rating
              Center(
                child: RatingBar.builder(
                  initialRating: selectedRating,
                  minRating: 1,
                  direction: Axis.horizontal,
                  allowHalfRating: false,
                  itemCount: 5,
                  itemPadding: const EdgeInsets.symmetric(horizontal: 12),
                  itemBuilder: (context, _) => const Icon(
                    Icons.star,
                    color: Colors.orange,
                  ),
                  onRatingUpdate: (rating) {
                    setState(() => selectedRating = rating);
                  },
                ),
              ),
              const SizedBox(height: 8),
              Center(
                child: Text(
                  selectedRating == 0
                      ? 'Pilih rating'
                      : _getRatingLabel(selectedRating),
                  style: Theme.of(context).textTheme.labelLarge,
                ),
              ),
              const SizedBox(height: 32),
              // Review Input
              Text(
                'Ulasan (Opsional)',
                style: Theme.of(context).textTheme.labelLarge,
              ),
              const SizedBox(height: 8),
              TextField(
                controller: reviewController,
                maxLines: 5,
                maxLength: 500,
                decoration: InputDecoration(
                  hintText: 'Bagikan pengalaman Anda...',
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(8),
                  ),
                ),
              ),
              const SizedBox(height: 24),
              // Photo Upload
              Text(
                'Foto (Opsional)',
                style: Theme.of(context).textTheme.labelLarge,
              ),
              const SizedBox(height: 8),
              GestureDetector(
                onTap: () => _pickImages(),
                child: Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(24),
                  decoration: BoxDecoration(
                    border: Border.all(color: AppTheme.borderColor),
                    borderRadius: BorderRadius.circular(8),
                    color: AppTheme.bgSecondary,
                  ),
                  child: Column(
                    children: [
                      const Icon(
                        Icons.cloud_upload,
                        size: 32,
                        color: AppTheme.textSecondary,
                      ),
                      const SizedBox(height: 12),
                      Text(
                        'Tap untuk menambahkan foto',
                        style: Theme.of(context).textTheme.bodySmall,
                      ),
                      const SizedBox(height: 4),
                      Text(
                        'Maksimal 5 foto',
                        style: Theme.of(context).textTheme.labelSmall,
                      ),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 12),
              // Selected Images Preview
              if (selectedImages.isNotEmpty)
                SizedBox(
                  height: 100,
                  child: ListView.builder(
                    scrollDirection: Axis.horizontal,
                    itemCount: selectedImages.length,
                    itemBuilder: (context, index) {
                      return Padding(
                        padding: const EdgeInsets.only(right: 8),
                        child: Stack(
                          children: [
                            Container(
                              width: 100,
                              decoration: BoxDecoration(
                                borderRadius: BorderRadius.circular(8),
                                image: DecorationImage(
                                  image: FileImage(
                                    File(selectedImages[index].path),
                                  ),
                                  fit: BoxFit.cover,
                                ),
                              ),
                            ),
                            Positioned(
                              top: 4,
                              right: 4,
                              child: GestureDetector(
                                onTap: () {
                                  setState(() {
                                    selectedImages.removeAt(index);
                                  });
                                },
                                child: Container(
                                  decoration: const BoxDecoration(
                                    shape: BoxShape.circle,
                                    color: Colors.red,
                                  ),
                                  padding: const EdgeInsets.all(4),
                                  child: const Icon(
                                    Icons.close,
                                    size: 16,
                                    color: Colors.white,
                                  ),
                                ),
                              ),
                            ),
                          ],
                        ),
                      );
                    },
                  ),
                ),
              const SizedBox(height: 32),
              // Submit Button
              Obx(
                () => SizedBox(
                  width: double.infinity,
                  height: 48,
                  child: ElevatedButton(
                    onPressed: selectedRating == 0 ||
                            ratingsController.isLoading.value
                        ? null
                        : () => _submitRating(),
                    child: ratingsController.isLoading.value
                        ? const SizedBox(
                            height: 24,
                            width: 24,
                            child: CircularProgressIndicator(
                              strokeWidth: 2,
                              valueColor:
                                  AlwaysStoppedAnimation<Color>(Colors.white),
                            ),
                          )
                        : const Text('Kirim Rating'),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  String _getRatingLabel(double rating) {
    switch (rating.toInt()) {
      case 1:
        return 'Sangat Buruk 😞';
      case 2:
        return 'Buruk 😕';
      case 3:
        return 'Biasa Saja 😐';
      case 4:
        return 'Baik 😊';
      case 5:
        return 'Sangat Baik 😍';
      default:
        return '';
    }
  }

  Future<void> _pickImages() async {
    if (selectedImages.length >= 5) {
      Get.snackbar('Warning', 'Maksimal 5 foto');
      return;
    }

    final pickedFiles = await imagePicker.pickMultiImage(
      imageQuality: 85,
      maxWidth: 1024,
      maxHeight: 1024,
    );

    if (pickedFiles != null) {
      setState(() {
        selectedImages.addAll(
          pickedFiles.take(5 - selectedImages.length),
        );
      });
    }
  }

  Future<void> _submitRating() async {
    final success = await ratingsController.submitRating(
      rating: selectedRating,
      review: reviewController.text,
      photoUrls: [], // TODO: Upload images to storage
    );

    if (success) {
      Get.back();
    }
  }
}

// Import this for File class
import 'dart:io';
