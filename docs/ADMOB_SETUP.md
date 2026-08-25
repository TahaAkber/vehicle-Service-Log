# AdMob setup

The app uses an anchored adaptive banner above the bottom navigation on Home,
Analytics, and History. It also preloads an app-open ad for eligible warm starts.
Ads are intentionally hidden from authentication and the active Ride screen.

App-open ads are not shown on the first two authenticated launches, are only
shown when returning from the background, and have a four-hour frequency cap.
This avoids surprising users during a cold start and follows Google's app-open
guidance.

## Test ads

Keep this in `.env` while developing:

```dotenv
EXPO_PUBLIC_ADS_USE_TEST_IDS=true
```

This selects Google's official demo app IDs and banner ID. Do not use live ads
while developing or clicking through the app.

## Live ads

Create Android and iOS apps in AdMob, then create one banner unit for each app.
Fill these values in `.env` locally and in the matching EAS environment:

```dotenv
EXPO_PUBLIC_ADS_USE_TEST_IDS=false
ADMOB_ANDROID_APP_ID=ca-app-pub-XXXXXXXXXXXXXXXX~XXXXXXXXXX
ADMOB_IOS_APP_ID=ca-app-pub-XXXXXXXXXXXXXXXX~XXXXXXXXXX
EXPO_PUBLIC_ADMOB_ANDROID_BANNER_ID=ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX
EXPO_PUBLIC_ADMOB_IOS_BANNER_ID=ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX
EXPO_PUBLIC_ADMOB_ANDROID_APP_OPEN_ID=ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX
EXPO_PUBLIC_ADMOB_IOS_APP_OPEN_ID=ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX
```

App IDs contain `~`; ad unit IDs contain `/`. The app config stops a live build
when either app ID is missing. Before release, also configure the GDPR/IDFA
messages in AdMob's Privacy & messaging section.

The AdMob package contains native code and does not run in Expo Go. After adding
or changing native app IDs, rebuild and reinstall the development/production app:

```powershell
npx expo run:android
```

For an EAS build, use the existing preview or production profile after adding the
same variables to that EAS environment.

`react-native-google-mobile-ads` is intentionally pinned to `16.0.3`: newer 16.x
releases use Google Mobile Ads 25.x, whose Kotlin metadata is newer than Expo SDK
57's Kotlin toolchain. Recheck native compatibility before upgrading this package.
