# AFTER FLUTTER SDK INSTALLED - STEP BY STEP GUIDE

## ✅ LANGKAH 1: VERIFY FLUTTER INSTALLATION

```bash
# Check if Flutter installed correctly
flutter --version

# Expected output:
# Flutter 3.x.x • channel stable
# Dart 3.x.x
# DevTools 2.x.x
```

**Jika error:** Restart terminal/PowerShell

---

## 📁 LANGKAH 2: NAVIGATE KE PROJECT FOLDER

```bash
# Go to your downloads folder where Flutter project is
cd C:\Users\hendr\Downloads\suruhin-flutter

# Or wherever you extracted the files
# Example: cd D:\Projects\suruhin-flutter
```

**Verify folder contains:**
```
suruhin-flutter/
├── lib/
│   ├── screens/
│   ├── controllers/
│   ├── models/
│   └── main.dart
├── assets/
├── pubspec.yaml ← This is important!
├── android/
├── ios/
└── web/
```

---

## 📥 LANGKAH 3: GET DEPENDENCIES (PENTING!)

```bash
# Download all required packages
flutter pub get

# This will take 2-3 minutes
# You'll see output like:
# Running "flutter pub get" in suruhin-flutter...
# Running "flutter pub get" in suruhin-flutter... (took 45.2s)
```

**What happens:**
- Flutter downloads all 40+ dependencies
- Creates `.pubspec.lock` file
- Prepares project for building

**Jika error:** 
```bash
# Clean and retry
flutter clean
flutter pub get
```

---

## 🔍 LANGKAH 4: VERIFY SETUP WITH DOCTOR

```bash
# Check if everything is configured correctly
flutter doctor

# Expected output should show:
# ✓ Flutter (Channel stable, 3.x.x)
# ✓ Android toolchain
# ✓ Chrome (web development)
# ✓ Visual Studio Code (or IDE you use)
```

**If any ✗ (red X):** Most are OK, as long as Android toolchain is ✓

---

## 🎯 LANGKAH 5: BUILD DEBUG APK (OPTIONAL - FOR TESTING)

```bash
# Build APK for testing (faster)
flutter build apk --debug

# This will take 5-10 minutes
# Output: build/app/outputs/apk/debug/app-debug.apk
```

**Kapan gunakan debug:**
- Testing locally
- Development phase
- Size lebih besar (~80 MB)
- Runs slower on device

---

## 🚀 LANGKAH 6: BUILD RELEASE APK (PRODUCTION!)

```bash
# Build APK for release (optimized)
flutter build apk --release

# This will take 10-15 minutes
# Output: build/app/outputs/apk/release/app-release.apk
```

**Kapan gunakan release:**
- Production deployment
- Play Store upload
- Size lebih kecil (~60 MB)
- Runs faster on device
- Optimized code

---

## 📱 LANGKAH 7: FIND YOUR APK

After build finishes:

```bash
# Check if APK exists
ls -la build/app/outputs/apk/release/

# You should see:
# app-release.apk (60 MB)
```

**On Windows:**
```
C:\Users\hendr\Downloads\suruhin-flutter\build\app\outputs\apk\release\app-release.apk
```

---

## 📲 LANGKAH 8: INSTALL APK TO DEVICE (OPTIONAL)

### **If you have Android device:**

```bash
# Enable USB debugging on your Android device
# Settings > Developer Options > USB Debugging

# Connect device via USB

# Install APK
adb install build/app/outputs/apk/release/app-release.apk

# Or if you have multiple devices
adb devices  # List all connected devices
adb -s <device-id> install build/app/outputs/apk/release/app-release.apk
```

### **If you have Android emulator:**

```bash
# Start emulator first
# Then install
adb install build/app/outputs/apk/release/app-release.apk
```

### **If no device/emulator:**

That's OK! Just get the APK file:
- Location: `build/app/outputs/apk/release/app-release.apk`
- Share via email/drive
- Send to testers
- Or test later when have device

---

## ✅ COMPLETE SEQUENCE (COPY & PASTE)

```bash
# 1. Navigate to project
cd C:\Users\hendr\Downloads\suruhin-flutter

# 2. Get dependencies
flutter pub get

# 3. Verify setup
flutter doctor

# 4. Build APK!
flutter build apk --release

# 5. Find APK
dir build\app\outputs\apk\release\
```

**Total time:** ~20-30 minutes

---

## 🎁 AFTER APK IS READY

Your APK file location:
```
C:\Users\hendr\Downloads\suruhin-flutter\build\app\outputs\apk\release\app-release.apk
```

**What to do next:**

### **Option A: Test on Device**
```bash
adb install build/app/outputs/apk/release/app-release.apk
# App will install on your Android phone
# Tap icon to launch
# Test all features
```

### **Option B: Share for Testing**
- Copy APK file
- Send via email/Drive
- Testers can install on their phones

### **Option C: Upload to Play Store**
- Sign up for Google Play Console
- Upload APK
- Configure store listing
- Publish to Play Store

---

## 🐛 TROUBLESHOOTING

### **Problem: "flutter: command not found"**
```
Solution: Flutter SDK not in PATH
- Add Flutter/bin to system PATH
- Restart PowerShell/terminal
```

### **Problem: "No Android SDK"**
```
Solution: Install Android Studio
- Download from https://developer.android.com/studio
- Install (includes Android SDK)
- Run flutter doctor again
```

### **Problem: "Build failed"**
```
Solution: Clean and retry
flutter clean
flutter pub get
flutter build apk --release
```

### **Problem: "Takes too long"**
```
Normal! First build takes longest (10-15 min)
Next builds faster (5-10 min)
Just wait...
```

---

## 📊 BUILD TIMES (TYPICAL)

| Step | Time |
|------|------|
| flutter pub get | 2-3 min |
| flutter build apk (1st) | 10-15 min |
| flutter build apk (next) | 5-10 min |
| **Total (1st time)** | **~15-20 min** |

---

## ✨ FINAL RESULT

**When done, you'll have:**

✅ APK file ready  
✅ Can install on Android  
✅ Can test all features  
✅ Can share with others  
✅ Can upload to Play Store  

---

## 🎯 NEXT STEPS AFTER APK BUILD

1. **Test on device** (if you have one)
   - Install APK
   - Test login (use test account)
   - Test browsing categories
   - Test order creation
   - Verify everything works

2. **Prepare Phase 2B deployment**
   - Setup Stripe
   - Setup Doku
   - Prepare server
   - Configure database

3. **Wait for next session**
   - I build Phase 2C
   - You deploy Phase 2B
   - Both parallel!

---

## 💡 TIPS

1. **Keep APK somewhere safe**
   - Backup to Google Drive
   - Backup to GitHub
   - Keep original file

2. **APK size might be large**
   - 60-80 MB is normal
   - Compress for sharing
   - Or upload to cloud storage

3. **If error during build**
   - Don't panic!
   - Run `flutter doctor` for diagnosis
   - Check Flutter docs for specific error
   - Google the error message

4. **Rebuild is fast**
   - After first build
   - Changes compile faster
   - Next builds only 5-10 min

---

## 🚀 YOU'RE READY!

You now know:
✅ How to get dependencies
✅ How to build APK
✅ How to test on device
✅ How to troubleshoot

**Just follow the steps above!**

---

## 📞 QUESTIONS?

If stuck anywhere:
1. Check troubleshooting section above
2. Run `flutter doctor -v` for detailed diagnosis
3. Google the error message
4. Check Flutter documentation

**You can do this!** 💪

