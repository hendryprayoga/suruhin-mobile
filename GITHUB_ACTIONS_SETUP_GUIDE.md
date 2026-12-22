# GITHUB ACTIONS - AUTO BUILD APK GUIDE

## 🎯 SETUP LANGKAH DEMI LANGKAH

---

## STEP 1: CREATE GITHUB REPOSITORY

### A. Buat repo baru di GitHub

1. **Go to:** https://github.com/new
2. **Repository name:** suruhin-flutter
3. **Description:** Suruhin - Marketplace Jasa Indonesia (Customer App)
4. **Visibility:** Public (atau Private, terserah)
5. **Click:** "Create repository"

**Result:** Repo URL seperti:
```
https://github.com/YOUR_USERNAME/suruhin-flutter
```

---

## STEP 2: PREPARE LOCAL FOLDER

```bash
# 1. Create project folder
mkdir C:\Projects\suruhin-flutter-github
cd C:\Projects\suruhin-flutter-github

# 2. Copy ALL Dart files dari outputs folder
# (copy semua .dart files, pubspec.yaml, android/, ios/, web/, assets/)

# 3. Initialize git
git init
git add .
git commit -m "Initial commit: Suruhin Flutter App"
```

---

## STEP 3: CONNECT TO GITHUB

```bash
# 1. Add remote repository
git remote add origin https://github.com/YOUR_USERNAME/suruhin-flutter.git

# 2. Rename branch to main (if needed)
git branch -M main

# 3. Push to GitHub
git push -u origin main
```

**Expected output:**
```
Enumerating objects: XX, done.
Counting objects: 100% (XX/XX), done.
Delta compression using up to 8 threads
To https://github.com/YOUR_USERNAME/suruhin-flutter.git
 * [new branch]      main -> main
Branch 'main' set up to track remote branch 'main' from 'origin'.
```

---

## STEP 4: CREATE WORKFLOWS FOLDER

```bash
# 1. Create .github/workflows folder
mkdir -p .github/workflows

# 2. Create build_apk.yml file inside
# Copy content dari file: .github_workflows_build_apk.yml
```

**Folder structure:**
```
suruhin-flutter/
├─ .github/
│  └─ workflows/
│     └─ build_apk.yml ← Ini file GitHub Actions
├─ lib/
├─ android/
├─ ios/
├─ pubspec.yaml
└─ [lainnya]
```

---

## STEP 5: PUSH WORKFLOW FILE

```bash
# 1. Add workflow file
git add .github/workflows/build_apk.yml

# 2. Commit
git commit -m "Add GitHub Actions workflow for APK build"

# 3. Push ke GitHub
git push origin main
```

---

## STEP 6: VERIFY WORKFLOW

1. **Go to:** https://github.com/YOUR_USERNAME/suruhin-flutter
2. **Click:** "Actions" tab
3. **Look for:** "Build Flutter APK" workflow

**You should see:**
- ✅ Workflow triggered
- ✅ Job running (yellow/blue)
- ✅ Or completed (green)

---

## STEP 7: WAIT FOR BUILD (10-15 MINUTES)

GitHub Actions akan:
1. ✅ Setup Java SDK
2. ✅ Setup Android SDK
3. ✅ Setup Flutter
4. ✅ Get dependencies
5. ✅ Build APK
6. ✅ Upload to releases

**Monitor di Actions tab**

---

## STEP 8: DOWNLOAD APK

Setelah build selesai (green checkmark):

### **Option A: From Releases**
1. Go to: https://github.com/YOUR_USERNAME/suruhin-flutter/releases
2. Find latest release
3. Download: `Suruhin-main.apk`

### **Option B: From Artifacts**
1. Go to: Actions tab
2. Click latest build
3. Scroll to "Artifacts"
4. Download: `apk-release`

**APK ready to install!** 🎉

---

## 🔄 AUTO-REBUILD ON EVERY PUSH

Workflow triggers setiap kali:
- ✅ Push ke main branch
- ✅ Push ke develop branch
- ✅ Create pull request
- ✅ Manual trigger (Actions tab)

**Example:**

```bash
# 1. Make changes ke code
# Edit lib/main.dart atau screen lain

# 2. Commit & push
git add .
git commit -m "Update: add new feature"
git push origin main

# 3. GitHub Actions auto-trigger!
# Check Actions tab untuk melihat build progress
```

---

## 🎯 WORKFLOW STEPS EXPLAINED

Setiap build otomatis:

1. **Checkout code** - Download latest code dari repo
2. **Setup Java** - Install Java SDK
3. **Setup Android SDK** - Install Android SDK & build tools
4. **Setup Flutter** - Download & setup Flutter
5. **Get dependencies** - Run: flutter pub get
6. **Build APK** - Run: flutter build apk --release
7. **Create Release** - Create GitHub release
8. **Upload to Release** - Upload APK ke releases
9. **Upload as Artifact** - Keep for 30 days

---

## 📊 BUILD TIME

- **First build:** 15-20 minutes
- **Subsequent builds:** 10-15 minutes
- **Cache helps:** GitHub cache dependencies

**Jadi tunggu ~15-20 min untuk APK pertama!**

---

## ✅ AFTER FIRST APK BUILT

**You'll have:**
✅ APK di releases
✅ APK di artifacts
✅ Auto-build untuk future changes
✅ Version tracking
✅ Release history

---

## 🐛 TROUBLESHOOTING

### **Build fails: "Flutter not found"**
- GitHub Actions setup-flutter gagal
- Solution: Workflow akan retry otomatis

### **Build fails: "Dependency error"**
- pubspec.yaml ada error
- Solution: Check pubspec.yaml syntax

### **Build too slow**
- Normal untuk first build
- Next builds lebih cepat (cached)

### **APK not found in releases**
- Build might not be completed
- Check Actions tab untuk error messages

---

## 🔐 SECURITY NOTES

- ✅ Workflow file public (aman)
- ✅ No secrets needed untuk build
- ✅ Jika butuh sign APK → need signing key
- ✅ For production: add keystore signing

---

## 📱 NEXT: INSTALL & TEST

Setelah APK downloaded:

```bash
# 1. Connect Android device
adb devices

# 2. Install APK
adb install Suruhin-main.apk

# 3. Launch app
# Tap icon di device

# 4. Test all features!
```

---

## 🎁 BONUS: MULTIPLE FLAVORS

Jika mau build multiple versions (dev/staging/prod):

```yaml
# Edit build_apk.yml
run: flutter build apk --release --flavor production
```

---

## 📞 NEXT STEPS

1. **Create GitHub repo**
2. **Push code**
3. **Add workflow file**
4. **Watch build** (Actions tab)
5. **Download APK** (10-15 min)
6. **Install & test!**

---

## ✨ AUTOMATION COMPLETE!

**Now:**
- Push code once
- APK builds automatically
- Download whenever ready
- No manual flutter build needed!

---

## 🎊 YOU NOW HAVE:

✅ Automated APK builds  
✅ Version control (Git)  
✅ Release management  
✅ Build history  
✅ 30-day artifact storage  
✅ One-command deployment  

---

**Ready?** Let's go! 🚀

