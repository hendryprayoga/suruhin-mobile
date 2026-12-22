# 🚀 Build APK - Quick Start Script

Saya akan berikan script yang mudah untuk build APK Anda sendiri (cepat & mudah!).

## ✅ Prerequisites Check

```bash
# Verifikasi setup Anda
flutter doctor -v

# Pastikan output menunjukkan:
# ✓ Flutter
# ✓ Android SDK
# ✓ Android Studio  
# ✓ Connected devices (optional untuk emulator)
```

---

## 📝 Step-by-Step Build Guide

### **Step 1: Setup Project** (3 menit)

```bash
# Clone/extract project
cd path/to/suruhin-flutter

# Get dependencies
flutter pub get

# Check everything OK
flutter analyze
```

### **Step 2: Build Debug APK** (5 menit)

```bash
# Build debug APK (untuk testing)
flutter build apk --debug

# Output akan di:
# build/app/outputs/apk/debug/app-debug.apk
```

### **Step 3: Setup Release Build** (2 menit)

Buat file `android/key.properties`:

```properties
storePassword=YOUR_STORE_PASSWORD
keyPassword=YOUR_KEY_PASSWORD
keyAlias=suruhin
storeFile=keystore.jks
```

Generate keystore (sekali saja):

```bash
cd android/app

keytool -genkey -v -keystore keystore.jks \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -alias suruhin \
  -storepass YOUR_STORE_PASSWORD \
  -keypass YOUR_KEY_PASSWORD

cd ../..
```

### **Step 4: Build Release APK** (10 menit)

```bash
# Build release APK (untuk production/Play Store)
flutter build apk --release

# Output akan di:
# build/app/outputs/apk/release/app-release.apk
```

### **Step 5: Build App Bundle** (10 menit)

Untuk upload ke Play Store:

```bash
# Build AAB (Android App Bundle)
flutter build appbundle --release

# Output akan di:
# build/app/outputs/bundle/release/app-release.aab
```

---

## 📦 APK Sizes

| Type | Size | Use Case |
|------|------|----------|
| Debug APK | 150-200 MB | Testing di device |
| Release APK (single) | 60-80 MB | Direct install |
| Release APK (split) | 30-50 MB | Optimal size |
| AAB (App Bundle) | ~40 MB | Play Store |

---

## 📱 Install ke Device

### Via USB:
```bash
# Check connected devices
flutter devices

# Install
flutter install -d <device_id>
```

### Via ADB:
```bash
# Install debug APK
adb install build/app/outputs/apk/debug/app-debug.apk

# Install release APK
adb install build/app/outputs/apk/release/app-release.apk

# Replace existing app
adb install -r build/app/outputs/apk/release/app-release.apk
```

### Via File Manager:
```bash
# Copy APK to device folder
# Open file manager on device
# Tap APK to install
# Allow from unknown sources
```

---

## 🎯 Build Optimization

### Build Split APKs (Smaller):
```bash
flutter build apk --split-per-abi --release

# Output:
# - app-armeabi-v7a-release.apk (~30 MB)
# - app-arm64-v8a-release.apk (~35 MB)  
# - app-x86_64-release.apk (~40 MB)
```

### Analyze Size:
```bash
flutter build apk --analyze-size --release

# Shows which packages/assets use most space
```

---

## 🐛 Troubleshooting

### "Build failed" - Gradle issue
```bash
flutter clean
flutter pub get
flutter build apk --release
```

### "Target platform not supported"
```bash
# Update Flutter
flutter upgrade

# Try again
flutter build apk --release
```

### "Keystore not found"
```bash
# Check file exists
ls -la android/app/keystore.jks

# If not, regenerate:
keytool -genkey -v -keystore android/app/keystore.jks \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -alias suruhin \
  -storepass YOUR_PASSWORD \
  -keypass YOUR_PASSWORD
```

### "Insufficient disk space"
```bash
# Clean build cache
flutter clean

# This frees up ~200-500 MB
```

---

## 📊 Build Timing

| Step | Time |
|------|------|
| flutter pub get | 2-3 min |
| flutter analyze | 1 min |
| flutter build apk --debug | 5-7 min |
| flutter build apk --release | 8-12 min |
| flutter build appbundle --release | 8-12 min |
| **Total Setup** | **~30 min** |

---

## ✅ Verification

Setelah build, verifikasi:

```bash
# Check APK ada
ls -lh build/app/outputs/apk/release/app-release.apk

# Install ke device
adb install build/app/outputs/apk/release/app-release.apk

# Check installed
adb shell pm list packages | grep suruhin

# Test app berjalan
adb logcat | grep flutter
```

---

## 🚀 Submit to Play Store

Jika sudah build AAB:

1. Buat app di Google Play Console
2. Upload `app-release.aab`
3. Add screenshots, description, pricing
4. Test di internal testing first
5. Release ke production

---

## 📝 Summary

**Total waktu:** ~30-40 menit dari nol  
**Skill yang diperlukan:** Minimal - copy paste commands  
**Result:** APK siap install & deploy  

**Siap?** Follow langkah-langkah di atas! 🚀

---

**Butuh bantuan?** Saya siap guide step-by-step!

