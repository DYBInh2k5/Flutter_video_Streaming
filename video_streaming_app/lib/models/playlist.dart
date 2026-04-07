class Playlist {
  final int id;
  final int userId;
  final String name;
  final String description;
  final String? thumbnailUrl;
  final bool isPublic;
  final DateTime createdAt;
  final DateTime updatedAt;
  final List<int> videoIds; // IDs of videos in this playlist

  Playlist({
    required this.id,
    required this.userId,
    required this.name,
    required this.description,
    this.thumbnailUrl,
    required this.isPublic,
    required this.createdAt,
    required this.updatedAt,
    this.videoIds = const [],
  });

  factory Playlist.fromJson(Map<String, dynamic> json) {
    return Playlist(
      id: json['id'],
      userId: json['user_id'],
      name: json['name'],
      description: json['description'] ?? '',
      thumbnailUrl: json['thumbnail_url'],
      isPublic: json['is_public'] ?? true,
      createdAt: DateTime.parse(json['created_at']),
      updatedAt: DateTime.parse(json['updated_at']),
      videoIds: (json['video_ids'] as List<dynamic>?)?.cast<int>() ?? [],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'user_id': userId,
      'name': name,
      'description': description,
      'thumbnail_url': thumbnailUrl,
      'is_public': isPublic,
      'created_at': createdAt.toIso8601String(),
      'updated_at': updatedAt.toIso8601String(),
      'video_ids': videoIds,
    };
  }

  int get videoCount => videoIds.length;
}
