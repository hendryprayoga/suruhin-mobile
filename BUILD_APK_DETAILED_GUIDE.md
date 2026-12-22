# 🚀 BUILD APK - LANGKAH DEMI LANGKAH DETAIL

## 📋 PERSIAPAN AWAL

Sebelum mulai, pastikan:
- ✅ Flutter sudah install
- ✅ Android SDK sudah install
- ✅ Punya 30 Dart files dari saya (sudah download)
- ✅ Punya 3 build guides dari saya

---

## 🎯 LANGKAH 1: Siapkan Project Folder

**Buat folder baru untuk project:**

```bash
# Windows
mkdir C:\projects\suruhin-flutter
cd C:\projects\suruhin-flutter

# Mac/Linux
mkdir ~/projects/suruhin-flutter
cd ~/projects/suruhin-flutter
```

**Copy semua 30 Dart files ke folder:**
- pubspec.yaml (copy ke root folder)
- lib/main.dart dan semua file lainnya (copy ke lib/ folder)

**Struktur folder seharusnya:**
```
suruhin-flutter/
├── pubspec.yaml          ← dari saya
├── lib/
│   ├── main.dart         ← dari saya
│   ├── app/
│   │   ├── theme/
│   │   ├── services/
│   │   ├── routes/
│   │   ├── bindings/
│   │   ├── controllers/  ← 7 controller files
│   │   └── screens/      ← 12 screen files
│   └── ...
├── android/              ← auto-generate oleh Flutter
├── ios/                  ← auto-generate oleh Flutter
└── ...
```

---

## ⚙️ LANGKAH 2: Setup Flutter Project (3 menit)

**Buka terminal/command prompt di folder suruhin-flutter:**

```bash
# Pastikan Anda di folder yang benar
cd C:\projects\suruhin-flutter

# Verifikasi Flutter terinstall
flutter --version

# Output harusnya:
# Flutter 3.x.x • channel stable • ...
# Framework • revision ...
# Engine • revision ...
# Dart 3.x.x
```

---

## 📥 LANGKAH 3: Download Dependencies (2-3 menit)

**Jalankan command ini:**

```bash
flutter pub get
```

**Tunggu sampai selesai. Terminal akan menampilkan:**
```
Running "flutter pub get" in suruhin-flutter...
Resolving dependencies... (bisa agak lama)
...
Got dependencies in X.XXs
```

---

## 🔑 LANGKAH 4: Setup Keystore (2 menit - sekali aja)

**Generate keystore file untuk signing APK:**

```bash
# Navigate ke android/app folder
cd android/app

# Generate keystore (replace PASSWORD dengan password Anda)
keytool -genkey -v -keystore keystore.jks ^
  -keyalg RSA -keysize 2048 -validity 10000 ^
  -alias suruhin ^
  -storepass PASSWORD123 ^
  -keypass PASSWORD123

# Jika di Mac/Linux, gunakan backslash:
keytool -genkey -v -keystore keystore.jks \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -alias suruhin \
  -storepass PASSWORD123 \
  -keypass PASSWORD123
```

**Output:**
```
Generating RSA keyPair with 2048-bit strength...
Certificate fingerprint (SHA1): ...
Certificate fingerprint (SHA256): ...
```

**Selesai!** File `keystore.jks` sudah jadi di `android/app/`

---

## 📝 LANGKAH 5: Create Key Properties File (1 menit)

**Buat file `android/key.properties`:**

**Windows - Buat file kosong:**
1. Buka `android/key.properties` (atau create if not exist)
2. Paste ini:

```properties
storePassword=PASSWORD123
keyPassword=PASSWORD123
keyAlias=suruhin
storeFile=keystore.jks
```

**Mac/Linux:**
```bash
cd android
cat > key.properties << EOF
storePassword=PASSWORD123
keyPassword=PASSWORD123
keyAlias=suruhin
storeFile=keystore.jks
EOF
```

**Back ke root folder:**
```bash
cd ../..
```

---

## 🏗️ LANGKAH 6: Build Release APK (10-12 menit)

**Jalankan build command:**

```bash
# Back ke root folder suruhin-flutter
cd C:\projects\suruhin-flutter

# Build release APK
flutter build apk --release
```

**Tunggu proses build. Terminal akan menampilkan:**
```
Building with sound null safety
...
Building APK...
✓ Built build/app/outputs/apk/release/app-release.apk (XX.XMB)

Built the following APK(s):
  C:\projects\suruhin-flutter\build\app\outputs\apk\release\app-release.apk

Your APK is ready at:
build/app/outputs/apk/release/app-release.apk
```

**APK sudah jadi!** ✅

---

## 📱 LANGKAH 7: Verifikasi APK

**Pastikan APK ada:**

```bash
# Windows
dir build\app\outputs\apk\release\

# Mac/Linux
ls -lh build/app/outputs/apk/release/

# Harusnya nampak:
# app-release.apk (60-80 MB)
```

---

## 📲 LANGKAH 8: Install ke Device (1-2 menit)

**Pastikan device/emulator sudah connect:**

```bash
# Check device connected
adb devices

# Output harusnya:
# List of attached devices
# emulator-5554 device
# atau
# YOUR_DEVICE_ID device
```

**Install APK:**

```bash
# Method 1: Via Flutter (recommended)
flutter install -d <device_id>

# Method 2: Via ADB
adb install build/app/outputs/apk/release/app-release.apk

# Output:
# Success! App installed!
```

---

## 🎮 LANGKAH 9: Test App di Device

**Buka app di device:**
1. Cari icon "Suruhin" di home screen
2. Tap untuk buka
3. Harusnya muncul splash screen → login screen

**Test fitur:**
- ✅ Login (gunakan phone: +628123456789, password: password123)
- ✅ Browse categories
- ✅ Search providers
- ✅ View provider details
- ✅ Create order
- ✅ Chat (kalau provider online)
- ✅ Rate & review

---

## 🎯 RINGKASAN TOTAL WAKTU

| Langkah | Waktu |
|---------|-------|
| 1. Siapkan folder | 2 min |
| 2. Setup project | 1 min |
| 3. flutter pub get | 2-3 min |
| 4. Setup keystore | 2 min |
| 5. Create key.properties | 1 min |
| 6. flutter build apk | 10-12 min |
| 7. Verify APK | 1 min |
| 8. adb install | 1-2 min |
| 9. Test app | 2-3 min |
| **TOTAL** | **~25-30 menit** |

---

## ⚠️ TROUBLESHOOTING

### Error: "Flutter command not found"
```bash
# Flutter belum di PATH
# Download dari: https://flutter.dev/docs/get-started/install

# Atau test dari Flutter folder:
C:\flutter\bin\flutter --version
```

### Error: "Android SDK not found"
```bash
# Android SDK belum install
# Download: https://developer.android.com/studio

# Set ANDROID_HOME:
# Windows: setx ANDROID_HOME "C:\Android\sdk"
# Mac/Linux: export ANDROID_HOME=$HOME/Android/Sdk
```

### Error: "Gradle build failed"
```bash
# Clean and retry
flutter clean
flutter pub get
flutter build apk --release
```

### Error: "Keystore not found"
```bash
# Check file exists
ls -la android/app/keystore.jks

# If not ada, regenerate (Langkah 4)
```

### App crash saat buka
```bash
# Check logs
flutter logs

# atau via adb:
adb logcat | grep flutter
```

---

## 🎁 FILES YANG ANDA PERLUKAN

Sudah saya berikan:
1. ✅ 30 Dart source files
2. ✅ pubspec.yaml (all dependencies)
3. ✅ BUILD_APK_QUICK_START.md
4. ✅ BUILD_AND_TESTING_GUIDE.md
5. ✅ FLUTTER_README.md

**Semuanya ada - tinggal follow langkah di atas!**

---

## 🚀 MULAI SEKARANG!

Sudah siap? Mari start:

```bash
# Langkah 1-3 (setup)
mkdir C:\projects\suruhin-flutter
cd C:\projects\suruhin-flutter
# (copy semua 30 files ke folder)
flutter pub get

# Langkah 4-5 (keystore)
cd android/app
keytool -genkey -v -keystore keystore.jks -keyalg RSA -keysize 2048 -validity 10000 -alias suruhin -storepass PASSWORD123 -keypass PASSWORD123
# (create key.properties file)

# Langkah 6-9 (build & install)
cd ../..
flutter build apk --release
adb install build/app/outputs/apk/release/app-release.apk
```

**30 menit kemudian: APK siap di device!** ✅

---

**PERTANYAAN?** Tanya di langkah mana Anda stuck!

