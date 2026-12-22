# Suruhin Flutter App - Phase 2A

## 📱 Overview

Suruhin Flutter App adalah aplikasi mobile customer-facing untuk marketplace jasa Indonesia. Memungkinkan customer untuk mencari, menemukan, dan memesan jasa dari provider terverifikasi.

**Status:** Phase 2A - Setup & Authentication ✅

---

## 🏗 Project Structure

```
suruhin_flutter/
├── lib/
│   ├── main.dart                          # App entry point
│   ├── app/
│   │   ├── bindings/
│   │   │   ├── initial_binding.dart       # Global dependencies
│   │   │   ├── auth_binding.dart          # Auth screen dependencies
│   │   │   └── home_binding.dart          # Home screen dependencies
│   │   ├── controllers/
│   │   │   ├── auth_controller.dart       # Authentication logic
│   │   │   └── home_controller.dart       # Home screen logic
│   │   ├── screens/
│   │   │   ├── splash_screen.dart         # Splash/Loading screen
│   │   │   ├── auth/
│   │   │   │   ├── login_screen.dart      # Login UI
│   │   │   │   └── register_screen.dart   # Registration UI
│   │   │   ├── home/
│   │   │   │   └── home_screen.dart       # Home/Dashboard
│   │   │   ├── categories/
│   │   │   │   └── categories_screen.dart # Category listing
│   │   │   ├── providers/
│   │   │   │   ├── providers_screen.dart  # Provider list
│   │   │   │   └── provider_detail_screen.dart # Provider details
│   │   │   ├── orders/
│   │   │   │   ├── create_order_screen.dart
│   │   │   │   └── order_detail_screen.dart
│   │   │   ├── chat/
│   │   │   │   └── chat_screen.dart
│   │   │   └── profile/
│   │   │       └── profile_screen.dart
│   │   ├── services/
│   │   │   └── api_client.dart            # HTTP client & API calls
│   │   ├── routes/
│   │   │   ├── app_pages.dart             # Route definitions
│   │   │   └── app_routes.dart            # Route constants
│   │   ├── theme/
│   │   │   └── app_theme.dart             # App styling & colors
│   │   └── widgets/
│   │       ├── custom_app_bar.dart
│   │       ├── custom_button.dart
│   │       ├── provider_card.dart
│   │       └── category_card.dart
│   ├── assets/
│   │   ├── images/
│   │   ├── icons/
│   │   ├── animations/
│   │   └── fonts/
│   └── env/
│       └── env_config.dart
├── pubspec.yaml                           # Dependencies
├── pubspec.lock
├── android/                               # Android native code
├── ios/                                   # iOS native code
├── web/                                   # Web (optional)
├── analysis_options.yaml                  # Linting rules
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- Flutter SDK 3.0+
- Dart 3.0+
- Android Studio / Xcode
- Backend API running on http://localhost:3000

### Installation

```bash
# Clone repository
git clone https://github.com/suruhin/suruhin-flutter.git
cd suruhin-flutter

# Get dependencies
flutter pub get

# Generate build runner (for Hive models)
flutter pub run build_runner build

# Run app
flutter run
```

### Configuration

Create `.env` file:
```
API_BASE_URL=http://localhost:3000/api/v1
API_TIMEOUT=30
ENABLE_LOGGING=true
```

Or configure in `lib/env/env_config.dart`:
```dart
const String apiBaseUrl = 'http://localhost:3000/api/v1';
```

---

## ✨ Features Implemented (Phase 2A)

### ✅ Setup & Authentication (Task 1 - COMPLETE)
- [x] Flutter project structure
- [x] GetX state management
- [x] API client with Dio
- [x] JWT token management
- [x] Secure storage (flutter_secure_storage)
- [x] Authentication controller
- [x] Login screen
- [x] Register screen (customer & provider)
- [x] Splash screen
- [x] Route navigation

### 🔄 Phase 2A Tasks (Upcoming)

**Task 2: Category & Provider Discovery**
- Category listing with icons
- Search & filter providers
- Google Maps integration
- Location-based discovery

**Task 3: Order Creation & Tracking**
- Order form with validation
- Order submission
- Real-time status tracking
- Order history

**Task 4: Chat & Rating System**
- WebSocket-based messaging
- Real-time notifications
- Star rating UI
- Review submission

**Task 5: Build APK & Testing**
- E2E testing
- Performance optimization
- Production build
- APK generation

---

## 🔗 Backend Integration

### API Endpoints Used

**Authentication:**
```
POST /auth/register
POST /auth/login
POST /auth/refresh-token
```

**Categories:**
```
GET /categories?skip=0&take=20
GET /categories/:id
```

**Providers:**
```
GET /providers?skip=0&take=20
GET /providers/:id
GET /providers/me (for provider users)
```

### Expected Response Format

All backend responses follow this structure:
```json
{
  "success": true,
  "data": { /* actual data */ },
  "meta": {
    "timestamp": "2024-12-21T10:00:00Z",
    "total": 100
  },
  "error": {
    "code": "ERROR_CODE",
    "message": "Error message"
  }
}
```

---

## 🛠 Development

### Running in Debug Mode
```bash
flutter run -d <device_id>
```

### Hot Reload
```
Press 'r' in terminal during flutter run
```

### Building Release APK
```bash
flutter build apk --release
```

### Building Release App Bundle
```bash
flutter build appbundle --release
```

---

## 📦 Dependencies

### State Management
- **GetX** - Reactive state management & navigation

### HTTP & API
- **Dio** - HTTP client with interceptors
- **http** - Fallback HTTP library

### Storage
- **shared_preferences** - Key-value storage
- **flutter_secure_storage** - Secure token storage
- **hive** - Local database

### UI/UX
- **flutter_svg** - SVG rendering
- **cached_network_image** - Image caching
- **shimmer** - Loading animations
- **flutter_rating_bar** - Rating UI

### Location & Maps
- **google_maps_flutter** - Maps integration
- **geolocator** - Location services
- **location** - Device location

### Real-time
- **web_socket_channel** - WebSocket for chat

### Others
- **firebase_core** - Firebase initialization
- **firebase_messaging** - Push notifications
- **firebase_analytics** - Analytics
- **image_picker** - Image selection
- **camera** - Camera capture

---

## 🧪 Testing

### E2E Tests (Coming in Task 5)
```bash
flutter drive --target=test_driver/app.dart
```

### Unit Tests
```bash
flutter test
```

---

## 🔐 Security

- ✅ Secure token storage (flutter_secure_storage)
- ✅ JWT token with expiry refresh
- ✅ HTTPS ready (configure in production)
- ✅ Input validation
- ✅ Error handling without exposing sensitive data

---

## 📱 Android & iOS Specific

### Android (android/app/build.gradle)
```gradle
minSdkVersion 21
targetSdkVersion 34
```

### iOS (ios/Podfile)
```
platform :ios, '12.0'
```

---

## 🚢 Deployment

### Production Checklist
- [ ] Update API_BASE_URL to production
- [ ] Enable HTTPS
- [ ] Update Firebase config
- [ ] Test all payment flows
- [ ] Optimize bundle size
- [ ] Run security review
- [ ] Setup analytics
- [ ] Configure error tracking (Sentry)

### Building for Production
```bash
# Android
flutter build apk --release --split-per-abi

# iOS
flutter build ipa --release
```

---

## 📚 Architecture Decisions

### Why GetX?
- Simple state management
- Built-in dependency injection
- Route management
- Reactive programming
- Less boilerplate than Provider/Bloc

### Why Dio instead of http?
- Interceptor support (for JWT refresh)
- Automatic JSON encoding/decoding
- Request/Response transformation
- Timeout handling

### Why Secure Storage?
- Encrypted storage for tokens
- Platform-specific secure implementation
- Required for production apps

---

## 🐛 Troubleshooting

### "Waiting for connection from debug service"
```bash
flutter clean
flutter pub get
flutter run
```

### "API connection refused"
- Check backend is running on http://localhost:3000
- For device: Use actual IP instead of localhost
- Check firewall settings

### "Build cache is corrupted"
```bash
flutter clean
flutter pub get
flutter build apk
```

### "Plugin not found"
```bash
flutter pub get
flutter pub upgrade
```

---

## 📞 Support

For issues or questions:
1. Check troubleshooting section above
2. Review backend API documentation
3. Check Flutter docs: https://flutter.dev/docs
4. Open issue on GitHub

---

## 📋 Roadmap

**Phase 2A:**
- [x] Setup & Authentication
- [ ] Category & Provider Discovery (Task 2)
- [ ] Order Creation & Tracking (Task 3)
- [ ] Chat & Rating System (Task 4)
- [ ] Build APK & Testing (Task 5)

**Phase 2B:** Payment Integration (Backend)

**Phase 2C:** Provider App & Advanced Features

---

## 📄 License

MIT License - See LICENSE file

---

**Last Updated:** December 21, 2024
**Version:** 1.0.0-alpha.1
**Flutter:** 3.0+
**Dart:** 3.0+
