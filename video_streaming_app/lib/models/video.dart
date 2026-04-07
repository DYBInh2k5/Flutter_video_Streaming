class Video {
  final int id;
  final int userId;
  final String title;
  final String description;
  final String? thumbnailUrl;
  final String videoUrl;
  final String? hlsPlaylistUrl;
  final int? duration;
  final int views;
  final String visibility;
  final String? qualityAvailable;
  final DateTime createdAt;
  final DateTime updatedAt;

  Video({
    required this.id,
    required this.userId,
    required this.title,
    required this.description,
    this.thumbnailUrl,
    required this.videoUrl,
    this.hlsPlaylistUrl,
    this.duration,
    required this.views,
    required this.visibility,
    this.qualityAvailable,
    required this.createdAt,
    required this.updatedAt,
  });

  factory Video.fromJson(Map<String, dynamic> json) {
    return Video(
      id: json['id'],
      userId: json['user_id'],
      title: json['title'],
      description: json['description'] ?? '',
      thumbnailUrl: json['thumbnail_url'],
      videoUrl: json['video_url'],
      hlsPlaylistUrl: json['hls_playlist_url'],
      duration: json['duration'],
      views: json['views'] ?? 0,
      visibility: json['visibility'] ?? 'public',
      qualityAvailable: json['quality_available'],
      createdAt: DateTime.parse(json['created_at']),
      updatedAt: DateTime.parse(json['updated_at']),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'user_id': userId,
      'title': title,
      'description': description,
      'thumbnail_url': thumbnailUrl,
      'video_url': videoUrl,
      'hls_playlist_url': hlsPlaylistUrl,
      'duration': duration,
      'views': views,
      'visibility': visibility,
      'quality_available': qualityAvailable,
      'created_at': createdAt.toIso8601String(),
      'updated_at': updatedAt.toIso8601String(),
    };
  }

  String get durationMinutes {
    if (duration == null) return 'Unknown';
    final minutes = duration! ~/ 60;
    final seconds = duration! % 60;
    return '$minutes:${seconds.toString().padLeft(2, '0')}';
  }

  List<String> get availableQualities {
    if (qualityAvailable == null) return ['480p', '720p'];
    return qualityAvailable!.split(',');
  }
}
