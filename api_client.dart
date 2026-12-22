import 'package:dio/dio.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

class ApiClient {
  static const String _baseUrl = 'http://localhost:3000/api/v1';
  static const String _tokenKey = 'auth_token';
  static const String _refreshTokenKey = 'refresh_token';

  final Dio _dio;
  final FlutterSecureStorage _storage;

  ApiClient()
      : _dio = Dio(
          BaseOptions(
            baseUrl: _baseUrl,
            connectTimeout: const Duration(seconds: 30),
            receiveTimeout: const Duration(seconds: 30),
            headers: {
              'Content-Type': 'application/json',
            },
          ),
        ),
        _storage = const FlutterSecureStorage() {
    _setupInterceptors();
  }

  void _setupInterceptors() {
    _dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) async {
          final token = await getToken();
          if (token != null) {
            options.headers['Authorization'] = 'Bearer $token';
          }
          return handler.next(options);
        },
        onError: (error, handler) async {
          if (error.response?.statusCode == 401) {
            final refreshed = await _refreshAccessToken();
            if (refreshed) {
              return handler.resolve(await _retry(error.requestOptions));
            }
          }
          return handler.next(error);
        },
      ),
    );
  }

  Future<Response<dynamic>> _retry(RequestOptions requestOptions) async {
    final options = Options(
      method: requestOptions.method,
      headers: requestOptions.headers,
    );
    return _dio.request<dynamic>(
      requestOptions.path,
      data: requestOptions.data,
      queryParameters: requestOptions.queryParameters,
      options: options,
    );
  }

  // Auth Endpoints
  Future<Map<String, dynamic>> register({
    required String phoneNumber,
    required String email,
    required String password,
    required String role,
  }) async {
    final response = await _dio.post(
      '/auth/register',
      data: {
        'phone_number': phoneNumber,
        'email': email,
        'password': password,
        'role': role,
      },
    );
    return response.data;
  }

  Future<Map<String, dynamic>> login({
    required String phoneNumber,
    required String password,
  }) async {
    final response = await _dio.post(
      '/auth/login',
      data: {
        'phone_number': phoneNumber,
        'password': password,
      },
    );

    final data = response.data['data'];
    await saveToken(data['accessToken']);
    if (data['refreshToken'] != null) {
      await _storage.write(key: _refreshTokenKey, value: data['refreshToken']);
    }

    return data;
  }

  Future<bool> _refreshAccessToken() async {
    try {
      final refreshToken = await _storage.read(key: _refreshTokenKey);
      if (refreshToken == null) return false;

      final response = await _dio.post(
        '/auth/refresh-token',
        data: {'refresh_token': refreshToken},
      );

      final newToken = response.data['data']['accessToken'];
      await saveToken(newToken);
      return true;
    } catch (e) {
      await clearToken();
      return false;
    }
  }

  // Categories Endpoints
  Future<List<dynamic>> getCategories({int skip = 0, int take = 20}) async {
    final response = await _dio.get(
      '/categories',
      queryParameters: {'skip': skip, 'take': take},
    );
    return response.data['data'];
  }

  // Providers Endpoints
  Future<List<dynamic>> getProviders({int skip = 0, int take = 20}) async {
    final response = await _dio.get(
      '/providers',
      queryParameters: {'skip': skip, 'take': take},
    );
    return response.data['data'];
  }

  Future<Map<String, dynamic>> getProviderProfile(String providerId) async {
    final response = await _dio.get('/providers/$providerId');
    return response.data['data'];
  }

  // Token Management
  Future<void> saveToken(String token) async {
    await _storage.write(key: _tokenKey, value: token);
  }

  Future<String?> getToken() async {
    return await _storage.read(key: _tokenKey);
  }

  Future<void> clearToken() async {
    await _storage.delete(key: _tokenKey);
    await _storage.delete(key: _refreshTokenKey);
  }

  Future<bool> isAuthenticated() async {
    final token = await getToken();
    return token != null;
  }
}
