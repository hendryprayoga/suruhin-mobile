# 🚀 Quick Start: GitHub Automated APK Building

## What This Does

You'll connect your Flutter project to GitHub and enable automatic APK building. Every time you push code:
- GitHub Actions runs the build automatically
- APK is created in ~15 minutes
- Download link appears in GitHub Releases

No manual build steps. No local Android SDK setup needed. Just push → wait → download.

---

## Prerequisites

Before starting, make sure you have:

- ✅ **GitHub Account** - Free tier works fine
- ✅ **GitHub CLI installed** - Download from https://cli.github.com/
- ✅ **GitHub Personal Access Token** - Create at https://github.com/settings/tokens
  - Click "Generate new token (classic)"
  - Select scopes: `repo` and `workflow`
  - Copy the token (you'll use it in Step 2)

---

## Step 1: Verify You're In The Right Folder

Open terminal/PowerShell and navigate to your Flutter project:

```bash
cd "C:\Users\hendr\AppData\Local\Claude-3p\local-agent-mode-sessions\08cbb169\00000000\dcd358fd\outputs"
```

Verify you see these files:
```bash
ls pubspec.yaml
ls lib/main.dart
```

If you don't see them, you're in the wrong folder. This is where your 30 Dart files live.

---

## Step 2: Run The Setup Script

Download and run the automated setup:

```bash
# Make script executable (macOS/Linux only - Windows ignores this)
chmod +x github-setup.sh

# Run the script
./github-setup.sh
```

**What the script does:**
1. Checks if GitHub CLI is installed
2. Authenticates with GitHub (opens browser if needed)
3. Initializes your git repo
4. Creates a new GitHub repository
5. Pushes all your code
6. Shows you download links

**On Windows:** If you get a permission error, right-click PowerShell and select "Run as Administrator", then run the script.

---

## Step 3: Monitor First Build & Download

The script outputs a link to your GitHub Actions tab. Visit that link:

```
https://github.com/YOUR-USERNAME/suruhin-flutter/actions
```

**What to expect:**
- ⏱️ Workflow starts within 1-2 minutes
- 🔨 Build runs (Android SDK setup, Flutter build, etc)
- ✅ Completes in ~15 minutes total
- 📥 APK available in "Releases" or "Artifacts"

**Download the APK:**
```
https://github.com/YOUR-USERNAME/suruhin-flutter/releases
```

Look for the asset named `app-release.apk` and download it.

---

## 🔄 Using It Repeatedly

After the first setup, every time you want to rebuild:

```bash
# Make changes to your code...
git add .
git commit -m "your message"
git push origin main
```

That's it. GitHub Actions automatically builds and releases a new APK.

---

## ❓ Troubleshooting

### "GitHub CLI not found"
- Install from https://cli.github.com/
- Then re-run the script

### "Authentication failed"
- Run: `gh auth logout`
- Run: `gh auth login`
- Choose "GitHub.com", then "HTTPS", then paste your Personal Access Token
- Re-run the script

### "Repository already exists"
- You already created it. That's fine.
- The script will push your code to the existing repo
- Check https://github.com/YOUR-USERNAME/suruhin-flutter/actions

### "Build hasn't started after 5 minutes"
- Go to Actions tab and refresh
- If still nothing, check the workflow file exists: `.github/workflows/build_apk.yml`
- If missing, manually create it (we have a template)

### "Build failed with error"
- Click the failed workflow run
- Scroll to the failing step
- Common issues:
  - **"pubspec.yaml not found"** → Your project structure is wrong
  - **"Flutter not found"** → Workflow setup issue (contact support)
  - **"Android SDK"** → Usually auto-fixed on retry

### "APK doesn't download"
- Check Releases tab: https://github.com/YOUR-USERNAME/suruhin-flutter/releases
- If no releases exist, build may still be running
- If build succeeded but no release, check Artifacts tab (expires after 30 days)

---

## 📞 Need Help?

- **Full workflow details:** See `.github/workflows/build_apk.yml`
- **GitHub Actions docs:** https://docs.github.com/actions
- **Flutter docs:** https://flutter.dev/docs

---

**Next Step:** Push your code to GitHub and watch it build! 🎉

---

## ✅ Success Checklist

After completing all 3 steps, you should have:

- [ ] GitHub account with personal access token created
- [ ] GitHub CLI installed and authenticated
- [ ] Script ran successfully without errors
- [ ] GitHub Actions tab shows build in progress or complete
- [ ] APK available in Releases or Artifacts
- [ ] Downloaded APK to your computer

If all boxes are checked ✅, you're done! Your app is now on GitHub with automated builds.
