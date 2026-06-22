# 📱 Build Standalone APK Guide

## Quick Build (No Android Studio Required)

### Method 1: EAS Build (Recommended)

#### Step 1: Install EAS CLI
```bash
npm install -g eas-cli
```

#### Step 2: Login to Expo
```bash
eas login
```

**Don't have an account?** Create free account at: https://expo.dev/signup

#### Step 3: Build APK
```bash
eas build --platform android --profile preview
```

**What you'll see:**
```
✔ Select a build profile: preview
✔ Project is configured for EAS Build
› Compressing project files...
› Uploading to EAS Build...
› Build started, this may take a few minutes...

Build details: https://expo.dev/accounts/yourname/projects/expense-tracker/builds/xxxxx
```

**Wait 10-15 minutes**, then you'll get:
```
✔ Build finished
Download URL: https://expo.dev/artifacts/xxxxx.apk
```

#### Step 4: Download & Install
1. Click the download URL
2. Download APK to your computer
3. Transfer to phone:
   - USB cable
   - Email to yourself
   - Upload to Google Drive/Dropbox
4. On phone: Tap the APK file
5. Allow "Install from unknown sources"
6. Install! 🎉

---

## Method 2: Using App.json Only (Internal Distribution)

#### Update app.json first:
Add version and build number:
```json
{
  "expo": {
    "version": "1.0.0",
    "android": {
      "versionCode": 1,
      "package": "com.expensetracker.app"
    }
  }
}
```

#### Then build:
```bash
eas build -p android --profile preview
```

---

## Method 3: Local Build (Requires Android Studio)

If you have Android Studio installed:

```bash
# Generate native android folder
npx expo prebuild

# Build APK locally
cd android
./gradlew assembleRelease

# APK location:
# android/app/build/outputs/apk/release/app-release.apk
```

---

## Build Profiles Explained

### Preview (APK)
- **Use for:** Testing on your phone
- **File:** .apk file
- **Size:** ~50-70MB
- **Command:** `eas build --profile preview`

### Production (AAB)
- **Use for:** Google Play Store
- **File:** .aab (Android App Bundle)
- **Command:** `eas build --profile production`

### Development
- **Use for:** Development with hot reload
- **Requires:** Development build + expo-dev-client
- **Command:** `eas build --profile development`

---

## Troubleshooting

### "No Expo account"
- Go to https://expo.dev/signup
- Create free account
- Run `eas login` again

### "Android keystore not found"
- EAS will automatically generate one
- Choose: "Generate new keystore"
- It's stored securely on Expo servers

### "Build failed"
- Check: `eas build:list`
- View logs for the failed build
- Common issues:
  - Package name conflicts
  - Invalid app.json
  - Network timeout

### "Cannot install APK"
- Enable "Unknown sources" on phone:
  - Settings → Security → Unknown Sources
  - Or: Settings → Apps → Special Access → Install Unknown Apps

---

## After Installation

### First Launch
1. Open "Expense Tracker" app
2. Grant any permissions if asked
3. Database initializes automatically
4. Sample data may be loaded
5. Start using! 🎉

### The App Works Completely Offline
✅ All data stored locally (SQLite)  
✅ No internet required  
✅ No server needed  
✅ All features work offline  

### Updates
To update the app:
1. Make changes to code
2. Increment version in app.json: `"version": "1.0.1"`
3. Increment versionCode: `"versionCode": 2`
4. Build again: `eas build --profile preview`
5. Install new APK (will replace old version)

---

## Build Time & Size

**Build Time:** 10-15 minutes  
**APK Size:** ~50-70 MB  
**App Size on Phone:** ~80-100 MB  

---

## Free vs Paid

### Free Tier (Expo)
- ✅ 30 builds per month
- ✅ Enough for personal use
- ✅ All features included

### No subscription needed for:
- Using the app
- Building APKs
- Updating the app

---

## Quick Commands Summary

```bash
# First time setup
npm install -g eas-cli
eas login
eas build:configure

# Build APK
eas build --platform android --profile preview

# Check build status
eas build:list

# View specific build
eas build:view [build-id]
```

---

## Alternative: Expo Application Services (EAS)

If you want automatic updates without reinstalling:

```bash
# Install EAS Update
npx expo install expo-updates

# Configure
eas update:configure

# Push updates
eas update --branch production --message "Bug fixes"
```

Users get updates automatically without downloading new APK!

---

## Production Release (Google Play Store)

When ready to publish:

1. **Build AAB:**
   ```bash
   eas build --platform android --profile production
   ```

2. **Submit to Play Store:**
   ```bash
   eas submit --platform android
   ```

3. **Or manually:**
   - Download .aab file
   - Upload to Google Play Console
   - Fill in store listing
   - Submit for review

---

## Summary

**Easiest way:**
```bash
npm install -g eas-cli
eas login
eas build --platform android --profile preview
```

Wait 15 minutes → Download APK → Install on phone → Done! 🚀

No need for:
- ❌ Android Studio
- ❌ JDK setup
- ❌ Gradle configuration
- ❌ Keystore management
- ❌ Running server

Just build once, install, and use forever! 📱
