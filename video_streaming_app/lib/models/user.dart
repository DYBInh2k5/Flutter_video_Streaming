class User {
  final int id;
  final String email;
  final String name;
  final String? profileImage;
  final String role;
  final String subscriptionPlan;
  final String subscriptionStatus;
  final DateTime createdAt;

  User({
    required this.id,
    required this.email,
    required this.name,
    this.profileImage,
    required this.role,
    required this.subscriptionPlan,
    required this.subscriptionStatus,
    required this.createdAt,
  });

  factory User.fromJson(Map<String, dynamic> json) {
    return User(
      id: json['id'],
      email: json['email'],
      name: json['name'],
      profileImage: json['profile_image'],
      role: json['role'] ?? 'user',
      subscriptionPlan: json['subscription_plan'] ?? 'free',
      subscriptionStatus: json['subscription_status'] ?? 'active',
      createdAt: DateTime.parse(json['created_at']),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'email': email,
      'name': name,
      'profile_image': profileImage,
      'role': role,
      'subscription_plan': subscriptionPlan,
      'subscription_status': subscriptionStatus,
      'created_at': createdAt.toIso8601String(),
    };
  }

  bool get isPremium => subscriptionPlan != 'free';
}
