import 'package:flutter/material.dart';
import 'package:get/get.dart';
import 'package:suruhin/app/controllers/ratings_controller.dart';
import 'package:suruhin/app/theme/app_theme.dart';

class RatingsListScreen extends StatefulWidget {
  const RatingsListScreen({Key? key}) : super(key: key);

  @override
  State<RatingsListScreen> createState() => _RatingsListScreenState();
}

class _RatingsListScreenState extends State<RatingsListScreen> {
  final ratingsController = Get.put(RatingsController());

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Rating & Ulasan'),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () => Get.back(),
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.add),
            onPressed: () {
              Get.toNamed('/rating-submit', arguments: {
                'order_id': ratingsController.orderId.value,
                'provider_id': ratingsController.providerId.value,
              });
            },
          ),
        ],
      ),
      body: Obx(
        () => ratingsController.isLoading.value
            ? const Center(child: CircularProgressIndicator())
            : ListView(
                children: [
                  // Rating Summary
                  _buildRatingSummary(context),
                  const SizedBox(height: 24),
                  // Rating Distribution
                  _buildRatingDistribution(context),
                  const SizedBox(height: 24),
                  // Reviews List
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 16),
                    child: Text(
                      'Ulasan (${ratingsController.ratings.length})',
                      style: Theme.of(context).textTheme.titleMedium?.copyWith(
                            fontWeight: FontWeight.bold,
                          ),
                    ),
                  ),
                  const SizedBox(height: 12),
                  if (ratingsController.ratings.isEmpty)
                    Center(
                      child: Padding(
                        padding: const EdgeInsets.all(24),
                        child: Text(
                          'Belum ada ulasan',
                          style: Theme.of(context).textTheme.bodyMedium,
                        ),
                      ),
                    )
                  else
                    ListView.builder(
                      shrinkWrap: true,
                      physics: const NeverScrollableScrollPhysics(),
                      padding: const EdgeInsets.symmetric(horizontal: 16),
                      itemCount: ratingsController.ratings.length,
                      itemBuilder: (context, index) {
                        final rating = ratingsController.ratings[index];
                        return _buildRatingCard(context, rating);
                      },
                    ),
                  const SizedBox(height: 24),
                ],
              ),
      ),
    );
  }

  Widget _buildRatingSummary(BuildContext context) {
    return Container(
      margin: const EdgeInsets.all(16),
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        color: AppTheme.bgSecondary,
        borderRadius: BorderRadius.circular(12),
      ),
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Rating Rata-rata',
                  style: Theme.of(context).textTheme.labelLarge,
                ),
                const SizedBox(height: 8),
                Row(
                  children: [
                    Text(
                      ratingsController.getAverageRating()
                          .toStringAsFixed(1),
                      style: Theme.of(context).textTheme.headlineLarge
                          ?.copyWith(
                            color: AppTheme.primaryColor,
                            fontWeight: FontWeight.bold,
                          ),
                    ),
                    const SizedBox(width: 8),
                    const Icon(
                      Icons.star,
                      color: Colors.orange,
                      size: 24,
                    ),
                  ],
                ),
              ],
            ),
          ),
          Column(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              Text(
                '${ratingsController.ratings.length}',
                style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                      fontWeight: FontWeight.bold,
                    ),
              ),
              Text(
                'Rating',
                style: Theme.of(context).textTheme.labelSmall,
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildRatingDistribution(BuildContext context) {
    final distribution = ratingsController.getRatingDistribution();
    final total = ratingsController.ratings.length;

    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: List.generate(
          5,
          (index) {
            final stars = 5 - index;
            final count = distribution[stars] ?? 0;
            final percentage = total == 0 ? 0 : (count / total * 100);

            return Padding(
              padding: const EdgeInsets.only(bottom: 12),
              child: Row(
                children: [
                  SizedBox(
                    width: 40,
                    child: Text('$stars ⭐'),
                  ),
                  Expanded(
                    child: ClipRRect(
                      borderRadius: BorderRadius.circular(4),
                      child: LinearProgressIndicator(
                        value: percentage / 100,
                        minHeight: 8,
                        backgroundColor: AppTheme.bgSecondary,
                        valueColor: AlwaysStoppedAnimation<Color>(
                          _getColorForRating(stars),
                        ),
                      ),
                    ),
                  ),
                  const SizedBox(width: 12),
                  SizedBox(
                    width: 40,
                    child: Text(
                      '$count',
                      textAlign: TextAlign.right,
                    ),
                  ),
                ],
              ),
            );
          },
        ),
      ),
    );
  }

  Widget _buildRatingCard(BuildContext context, dynamic rating) {
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Header: Name + Rating
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        rating['reviewer_name'] ?? 'Pengguna',
                        style:
                            Theme.of(context).textTheme.labelLarge?.copyWith(
                                  fontWeight: FontWeight.bold,
                                ),
                      ),
                      const SizedBox(height: 4),
                      Row(
                        children: List.generate(
                          5,
                          (index) => Icon(
                            Icons.star,
                            size: 16,
                            color: index < (rating['rating'] ?? 0).toInt()
                                ? Colors.orange
                                : AppTheme.borderColor,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
                Text(
                  _timeAgo(rating['created_at']),
                  style: Theme.of(context).textTheme.labelSmall,
                ),
              ],
            ),
            const SizedBox(height: 12),
            // Review Text
            if (rating['review'] != null && rating['review'].isNotEmpty)
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    rating['review'],
                    style: Theme.of(context).textTheme.bodySmall,
                  ),
                  const SizedBox(height: 12),
                ],
              ),
            // Photos
            if (rating['photos'] != null && rating['photos'].isNotEmpty)
              SizedBox(
                height: 80,
                child: ListView.builder(
                  scrollDirection: Axis.horizontal,
                  itemCount: (rating['photos'] as List).length,
                  itemBuilder: (context, index) {
                    return Container(
                      width: 80,
                      margin: const EdgeInsets.only(right: 8),
                      decoration: BoxDecoration(
                        borderRadius: BorderRadius.circular(8),
                        image: DecorationImage(
                          image: NetworkImage(rating['photos'][index]),
                          fit: BoxFit.cover,
                        ),
                      ),
                    );
                  },
                ),
              ),
          ],
        ),
      ),
    );
  }

  Color _getColorForRating(int rating) {
    switch (rating) {
      case 5:
        return AppTheme.secondaryColor;
      case 4:
        return Colors.lightGreen;
      case 3:
        return AppTheme.accentColor;
      case 2:
        return Colors.orange;
      case 1:
        return AppTheme.dangerColor;
      default:
        return AppTheme.textLight;
    }
  }

  String _timeAgo(dynamic timestamp) {
    if (timestamp == null) return '';
    try {
      final dateTime = DateTime.parse(timestamp.toString());
      final now = DateTime.now();
      final diff = now.difference(dateTime);

      if (diff.inDays > 0) {
        return '${diff.inDays}d lalu';
      } else if (diff.inHours > 0) {
        return '${diff.inHours}h lalu';
      } else if (diff.inMinutes > 0) {
        return '${diff.inMinutes}m lalu';
      } else {
        return 'Baru saja';
      }
    } catch (e) {
      return '';
    }
  }
}
