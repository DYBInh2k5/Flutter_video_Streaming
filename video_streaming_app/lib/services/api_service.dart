import 'package:dio/dio.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/user.dart';
import '../models/video.dart';
import '../models/playlist.dart';
import '../models/subscription.dart';

class ApiService {
  late Dio _dio;
  late SharedPreferences _prefs;
  String? _token;

  static const String baseUrl = 'http://192.168.1.100:5000/api'; // Change to your backend IP
  static const String tokenKey = 'auth_token';
  static const String userKey = 'user_data';

  ApiService() {
    _dio = Dio(
      BaseOptions(
        baseUrl: baseUrl,
        connectTimeout: const Duration(seconds: 10),
        receiveTimeout: const Duration(seconds: 10),
        contentType: 'application/json',
      ),
    );

    _dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) {
          if (_token != null) {
            options.headers['Authorization'] = 'Bearer $_token';
          }
          return handler.next(options);
        },
      ),
    );
  }

  Future<void> init() async {
    _prefs = await SharedPreferences.getInstance();
    _token = _prefs.getString(tokenKey);
  }

  // ==================== AUTH ====================

  Future<Map<String, dynamic>> register({
    required String email,
    required String password,
    required String name,
  }) async {
    try {
      final response = await _dio.post(
        '/auth/register',
        data: {
          'email': email,
          'password': password,
          'name': name,
        },
      );
      await _saveToken(response.data['token']);
      await _saveUser(response.data['user']);
      return response.data;
    } catch (e) {
      rethrow;
    }
  }

  Future<Map<String, dynamic>> login({
    required String email,
    required String password,
  }) async {
    try {
      final response = await _dio.post(
        '/auth/login',
        data: {
          'email': email,
          'password': password,
        },
      );
      await _saveToken(response.data['token']);
      await _saveUser(response.data['user']);
      return response.data;
    } catch (e) {
      rethrow;
    }
  }

  Future<Map<String, dynamic>> socialLogin({
    required String provider,
    required String providerId,
    required String email,
    required String name,
    String? profileImage,
  }) async {
    try {
      final response = await _dio.post(
        '/auth/social-login',
        data: {
          'provider': provider,
          'provider_id': providerId,
          'email': email,
          'name': name,
          'profile_image': profileImage,
        },
      );
      await _saveToken(response.data['token']);
      await _saveUser(response.data['user']);
      return response.data;
    } catch (e) {
      rethrow;
    }
  }

  Future<void> logout() async {
    _token = null;
    await _prefs.remove(tokenKey);
    await _prefs.remove(userKey);
  }

  // ==================== VIDEOS ====================

  Future<Map<String, dynamic>> getVideos({
    int page = 1,
    int limit = 10,
  }) async {
    try {
      final response = await _dio.get(
        '/videos',
        queryParameters: {
          'page': page,
          'limit': limit,
        },
      );
      return {
        'videos': (response.data['videos'] as List<dynamic>)
            .map((v) => Video.fromJson(v))
            .toList(),
        'total': response.data['total'],
        'page': response.data['page'],
        'limit': response.data['limit'],
      };
    } catch (e) {
      rethrow;
    }
  }

  Future<Video> getVideoById(int id) async {
    try {
      final response = await _dio.get('/videos/$id');
      return Video.fromJson(response.data);
    } catch (e) {
      rethrow;
    }
  }

  Future<Video> uploadVideo({
    required String title,
    required String description,
    required String videoFilePath,
    String visibility = 'public',
  }) async {
    try {
      final formData = FormData.fromMap({
        'title': title,
        'description': description,
        'visibility': visibility,
        'video': await MultipartFile.fromFile(videoFilePath),
      });

      final response = await _dio.post(
        '/videos',
        data: formData,
      );
      return Video.fromJson(response.data['video']);
    } catch (e) {
      rethrow;
    }
  }

  Future<Video> updateVideo({
    required int id,
    required String title,
    required String description,
    required String visibility,
  }) async {
    try {
      final response = await _dio.put(
        '/videos/$id',
        data: {
          'title': title,
          'description': description,
          'visibility': visibility,
        },
      );
      return Video.fromJson(response.data['video']);
    } catch (e) {
      rethrow;
    }
  }

  Future<void> deleteVideo(int id) async {
    try {
      await _dio.delete('/videos/$id');
    } catch (e) {
      rethrow;
    }
  }

  // ==================== PLAYLISTS ====================

  Future<List<Playlist>> getPlaylists() async {
    try {
      final response = await _dio.get('/playlists');
      return (response.data as List<dynamic>)
          .map((p) => Playlist.fromJson(p))
          .toList();
    } catch (e) {
      rethrow;
    }
  }

  Future<Playlist> getPlaylistWithVideos(int playlistId) async {
    try {
      final response = await _dio.get('/playlists/$playlistId');
      return Playlist.fromJson(response.data['playlist']);
    } catch (e) {
      rethrow;
    }
  }

  Future<Playlist> createPlaylist({
    required String name,
    required String description,
    bool isPublic = true,
  }) async {
    try {
      final response = await _dio.post(
        '/playlists',
        data: {
          'name': name,
          'description': description,
          'is_public': isPublic,
        },
      );
      return Playlist.fromJson(response.data['playlist']);
    } catch (e) {
      rethrow;
    }
  }

  Future<void> addVideoToPlaylist(int playlistId, int videoId) async {
    try {
      await _dio.post('/playlists/$playlistId/videos/$videoId');
    } catch (e) {
      rethrow;
    }
  }

  Future<void> removeVideoFromPlaylist(int playlistId, int videoId) async {
    try {
      await _dio.delete('/playlists/$playlistId/videos/$videoId');
    } catch (e) {
      rethrow;
    }
  }

  Future<void> deletePlaylist(int id) async {
    try {
      await _dio.delete('/playlists/$id');
    } catch (e) {
      rethrow;
    }
  }

  // ==================== SUBSCRIPTIONS ====================

  Future<Subscription> getUserSubscription() async {
    try {
      final response = await _dio.get('/subscriptions/user/subscription');
      return Subscription.fromJson(response.data);
    } catch (e) {
      rethrow;
    }
  }

  Future<Map<String, dynamic>> createPaymentIntent(String plan) async {
    try {
      final response = await _dio.post(
        '/subscriptions/create-payment-intent',
        data: {'plan': plan},
      );
      return response.data;
    } catch (e) {
      rethrow;
    }
  }

  Future<Map<String, dynamic>> confirmPayment({
    required String paymentIntentId,
    required String plan,
  }) async {
    try {
      final response = await _dio.post(
        '/subscriptions/confirm-payment',
        data: {
          'paymentIntentId': paymentIntentId,
          'plan': plan,
        },
      );
      return response.data;
    } catch (e) {
      rethrow;
    }
  }

  Future<void> cancelSubscription() async {
    try {
      await _dio.post('/subscriptions/cancel');
    } catch (e) {
      rethrow;
    }
  }

  // ==================== HELPERS ====================

  Future<void> _saveToken(String token) async {
    _token = token;
    await _prefs.setString(tokenKey, token);
  }

  Future<void> _saveUser(Map<String, dynamic> user) async {
    await _prefs.setString(userKey, user.toString());
  }

  String? getToken() => _token;
  bool get isAuthenticated => _token != null;
}
