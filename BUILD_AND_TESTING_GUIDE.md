# Flutter App - Build & Testing Guide

## 🏗 Android Build Configuration

### Step 1: Configure Android/app/build.gradle

```gradle
android {
    namespace "com.suruhin.app"
    compileSdkVersion 34

    defaultConfig {
        applicationId "com.suruhin.app"
        minSdkVersion 21
        targetSdkVersion 34
        versionCode 1
        versionName "1.0.0"
        
        // Bundle ID for iOS
        flutterVersionCodeStrategy = 'auto'
    }

    buildTypes {
        debug {
            debuggable true
            minifyEnabled false
        }
        
        release {
            debuggable false
            minifyEnabled true
            shrinkResources true
            
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
            
            signingConfig signingConfigs.release
        }
    }

    signingConfigs {
        release {
            keyAlias 'suruhin'
            keyPassword 'YOUR_KEY_PASSWORD'
            storeFile file('keystore.jks')
            storePassword 'YOUR_STORE_PASSWORD'
        }
    }
}
```

### Step 2: Create Android Keystore

```bash
# Generate keystore (one time only)
keytool -genkey -v -keystore keystore.jks \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -alias suruhin \
  -storepass YOUR_STORE_PASSWORD \
  -keypass YOUR_KEY_PASSWORD

# Move to android/app/ directory
mv keystore.jks android/app/
```

### Step 3: Configure AndroidManifest.xml

```xml
<!-- android/app/src/main/AndroidManifest.xml -->
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.suruhin.app">

    <!-- Permissions -->
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />
    <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />

    <application
        android:label="Suruhin"
        android:icon="@mipmap/ic_launcher"
        android:usesCleartextTraffic="false">
        
        <activity
            android:name=".MainActivity"
            android:launchMode="singleTop"
            android:exported="true"
            android:configChanges="orientation|keyboardHidden|keyboard|screenSize|smallestScreenSize|locale|layoutDirection|fontScale|screenLayout|density|uiMode"
            android:hardwareAccelerated="true"
            android:windowSoftInputMode="adjustResize">
            
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
```

### Step 4: Add Google Maps API Key

```xml
<!-- android/app/src/main/AndroidManifest.xml (inside <application>) -->
<meta-data
    android:name="com.google.android.geo.API_KEY"
    android:value="YOUR_GOOGLE_MAPS_API_KEY" />
```

---

## 🧪 Testing

### Unit Tests

```bash
# Run all unit tests
flutter test

# Run with coverage
flutter test --coverage

# Run specific test file
flutter test test/services/api_client_test.dart
```

### Integration Tests

```bash
# Create integration test file
# test_driver/app.dart

import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';
import 'package:suruhin/main.dart' as app;

void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  group('Suruhin App Integration Tests', () {
    testWidgets('Login flow', (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      // Find login button
      expect(find.text('Login'), findsOneWidget);

      // Enter credentials
      await tester.enterText(find.byType(TextField).first, '+628123456789');
      await tester.enterText(find.byType(TextField).last, 'password123');

      // Tap login
      await tester.tap(find.text('Login'));
      await tester.pumpAndSettle();

      // Verify navigation to home
      expect(find.text('Dashboard'), findsOneWidget);
    });

    testWidgets('Browse categories', (WidgetTester tester) async {
      // Test category browsing
    });

    testWidgets('Create order', (WidgetTester tester) async {
      // Test order creation flow
    });
  });
}
```

```bash
# Run integration tests on device
flutter drive --target=test_driver/app.dart
```

### Manual Testing Checklist

- [ ] **Authentication**
  - [ ] Can register as customer
  - [ ] Can register as provider
  - [ ] Can login with correct credentials
  - [ ] Cannot login with wrong credentials
  - [ ] Token refresh works after expiry

- [ ] **Categories & Providers**
  - [ ] Categories load correctly
  - [ ] Can search categories
  - [ ] Providers list loads
  - [ ] Can filter by rating
  - [ ] Provider details show correctly

- [ ] **Orders**
  - [ ] Can create order with form validation
  - [ ] Order confirmation shows correct data
  - [ ] Order status updates in real-time
  - [ ] Can cancel pending orders

- [ ] **Chat**
  - [ ] WebSocket connects successfully
  - [ ] Can send messages
  - [ ] Can receive messages in real-time
  - [ ] Connection status indicator works

- [ ] **Ratings**
  - [ ] Can submit rating and review
  - [ ] Can upload photos with rating
  - [ ] Rating distribution displays correctly
  - [ ] Can view all ratings

- [ ] **Network**
  - [ ] Works with WiFi
  - [ ] Works with 4G/LTE
  - [ ] Handles offline gracefully
  - [ ] Shows reconnection status

- [ ] **Performance**
  - [ ] App launches in <3 seconds
  - [ ] Smooth scrolling (60 FPS)
  - [ ] No memory leaks (device > 5 mins)
  - [ ] No crashes after 10 mins usage

---

## 📦 Building APK

### Debug APK (For Testing)

```bash
# Build debug APK
flutter build apk --debug

# Output: build/app/outputs/apk/debug/app-debug.apk
# Install on device
flutter install

# Or install manually
adb install build/app/outputs/apk/debug/app-debug.apk
```

### Release APK (For Production)

```bash
# Build release APK (single architecture)
flutter build apk --release

# Output: build/app/outputs/apk/release/app-release.apk

# Build split APKs (optimized per architecture)
flutter build apk --split-per-abi

# Output:
#   - build/app/outputs/apk/release/app-armeabi-v7a-release.apk
#   - build/app/outputs/apk/release/app-arm64-v8a-release.apk
#   - build/app/outputs/apk/release/app-x86_64-release.apk
```

### App Bundle (For Google Play)

```bash
# Build AAB (recommended for Play Store)
flutter build appbundle --release

# Output: build/app/outputs/bundle/release/app-release.aab
```

---

## 📊 Build Optimization

### Reduce APK Size

```bash
# Check dependencies
flutter pub analyze

# Remove unused dependencies
flutter pub get --enforced-platform-checks

# Enable code shrinking in release build (already done in build.gradle)
```

**Typical APK Sizes:**
- Debug: 150-200 MB
- Release (single): 60-80 MB
- Release (split): 30-50 MB per architecture

---

## 🚀 Installation

### Via USB

```bash
# Enable USB debugging on Android device
# Connect device via USB

# List connected devices
flutter devices

# Install app
flutter install -d <device_id>
```

### Via ADB

```bash
# Debug APK
adb install build/app/outputs/apk/debug/app-debug.apk

# Release APK
adb install build/app/outputs/apk/release/app-release.apk

# Reinstall (replace)
adb install -r build/app/outputs/apk/release/app-release.apk

# Uninstall
adb uninstall com.suruhin.app
```

---

## 🔍 Debugging

### Flutter Doctor

```bash
# Check setup
flutter doctor -v

# Output should show:
# - Flutter
# - Android SDK
# - Android Studio
# - Connected devices
```

### View Logs

```bash
# Real-time logs
flutter logs

# Logs from device
adb logcat

# Filter by app
adb logcat | grep "flutter"
```

### Performance Profiling

```bash
# Launch with profiling
flutter run --profile

# In app, press M for memory, etc.
```

---

## 📋 Pre-Release Checklist

- [ ] All tests passing (unit + integration)
- [ ] No console errors/warnings
- [ ] App icon configured
- [ ] Splash screen configured
- [ ] All API endpoints working
- [ ] Payment flow tested (if applicable)
- [ ] Chat WebSocket working
- [ ] Notifications working
- [ ] Offline mode graceful
- [ ] No hardcoded API URLs
- [ ] All env variables externalized
- [ ] README updated
- [ ] Version bumped
- [ ] Keystore secure
- [ ] ProGuard rules configured

---

## 📱 Version Management

```bash
# Check current version (pubspec.yaml)
# version: 1.0.0+1
#   - 1.0.0 = public version
#   - +1 = build number

# Update version
flutter pub get  # Updates version in pubspec.lock
```

---

## 🎯 Release to Play Store

### Prerequisites
1. Google Play Developer Account
2. Generated release keystore
3. App bundle built
4. Privacy policy URL
5. App screenshots
6. App description

### Steps

```bash
# 1. Build AAB
flutter build appbundle --release

# 2. Upload to Play Console
# - Create app
# - Upload AAB
# - Add screenshots, description, pricing
# - Configure release settings

# 3. Test release (closed testing first)
# - Invite testers
# - Collect feedback
# - Fix issues

# 4. Full release to production
```

---

## 🐛 Troubleshooting

### "Build failed" errors

```bash
# Clean build
flutter clean
flutter pub get
flutter build apk --release

# Check for dart errors
flutter analyze
```

### "Target platform not supported"

```bash
# Ensure correct SDK versions
flutter doctor -v

# Update SDK if needed
flutter upgrade
```

### "Keystore issues"

```bash
# Verify keystore exists
ls -la android/app/keystore.jks

# Check keystore validity
keytool -list -v -keystore android/app/keystore.jks
```

---

## 📚 Additional Resources

- [Flutter Official Build Docs](https://flutter.dev/docs/deployment/android)
- [Android Performance](https://developer.android.com/topic/performance)
- [Google Play Console Help](https://support.google.com/googleplay/android-developer)

---

**Last Updated:** December 21, 2024  
**Status:** Ready for Production Build
