class Subscription {
  final int? id;
  final int userId;
  final String plan; // 'free', 'monthly', 'yearly'
  final String? stripeSubscriptionId;
  final String status; // 'active', 'cancelled', 'expired'
  final double? price;
  final DateTime? startDate;
  final DateTime? endDate;
  final DateTime? createdAt;
  final DateTime? updatedAt;

  Subscription({
    this.id,
    required this.userId,
    required this.plan,
    this.stripeSubscriptionId,
    required this.status,
    this.price,
    this.startDate,
    this.endDate,
    this.createdAt,
    this.updatedAt,
  });

  factory Subscription.fromJson(Map<String, dynamic> json) {
    return Subscription(
      id: json['id'],
      userId: json['user_id'],
      plan: json['plan'] ?? 'free',
      stripeSubscriptionId: json['stripe_subscription_id'],
      status: json['status'] ?? 'active',
      price: json['price'] != null ? double.parse(json['price'].toString()) : null,
      startDate: json['start_date'] != null ? DateTime.parse(json['start_date']) : null,
      endDate: json['end_date'] != null ? DateTime.parse(json['end_date']) : null,
      createdAt: json['created_at'] != null ? DateTime.parse(json['created_at']) : null,
      updatedAt: json['updated_at'] != null ? DateTime.parse(json['updated_at']) : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'user_id': userId,
      'plan': plan,
      'stripe_subscription_id': stripeSubscriptionId,
      'status': status,
      'price': price,
      'start_date': startDate?.toIso8601String(),
      'end_date': endDate?.toIso8601String(),
      'created_at': createdAt?.toIso8601String(),
      'updated_at': updatedAt?.toIso8601String(),
    };
  }

  bool get isActive => status == 'active';
  bool get isFree => plan == 'free';
  bool get isPremium => plan == 'monthly' || plan == 'yearly';

  int? get daysRemainingInSubscription {
    if (endDate == null) return null;
    final now = DateTime.now();
    if (now.isAfter(endDate!)) return 0;
    return endDate!.difference(now).inDays;
  }

  String get planDisplayName {
    switch (plan) {
      case 'monthly':
        return 'Monthly Premium';
      case 'yearly':
        return 'Yearly Premium';
      default:
        return 'Free Plan';
    }
  }
}
