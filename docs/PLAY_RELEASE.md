# Play release preparation

The Play Console app is `com.app.vehicleServiceLog`. `app.config.js` pins the Android application ID to that existing app. Native Android files were regenerated with the intended package and ad SDK metadata.

## Ads

AdMob banners are integrated on Analytics and History only. Ride tracking has no advertising placement. The SDK initializes only after Google's UMP flow permits ad requests. Required ad privacy controls remain accessible if a banner fails. Development uses Google test ads. Release has no fallback to test units.

Production EAS configuration fails unless these public IDs are supplied:

```
EXPO_PUBLIC_ADMOB_ANDROID_APP_ID=ca-app-pub-<publisher>~<app>
EXPO_PUBLIC_ADMOB_ANDROID_BANNER_ID=ca-app-pub-<publisher>/<unit>
```

The existing Android app and banner were found in AdMob and their public IDs added to `eas.json` for production. Development continues to use Google test IDs. The only published European consent message inspected covered DevTools Pro, not Vehicle Service Logs. Enable and verify Privacy & messaging for this app before setting `ADMOB_CONSENT_CONFIGURED=true`. Production builds fail until that explicit release readiness flag is present. AdMob currently reports limited ad serving pending store linkage/review.

Activity-recognition permissions were removed because ride tracking uses GPS rather than health/activity APIs. Upload the updated bundle before attempting the Health declaration; the old uploaded bundle triggers mandatory health features.

Validation: TypeScript and configuration guards passed. Native ads Java/Kotlin compilation progressed, but full debug assembly failed in Worklets CMake under Java 25 and Expo Kotlin files locked under OneDrive. No release binary was produced. Use a separate non-OneDrive build checkout with an Android-supported JDK and verify a complete device build before upload.

## Still required before upload

- Regenerate native Android code and validate an actual device build with the intended package, signing key, background location disclosures and permission flow.
- Finish accurate Play Data safety for Supabase auth and garage sync, optional precise/background location, map/search services, and Google Mobile Ads SDK collection/sharing. Never declare no collection.
- Implement and verify in-app account deletion, and ensure support can honor website deletion requests. The existing app had no account-deletion flow.
- Ensure app access instructions and reviewer login reflect required sign-in.
- Supply genuine screenshots of the final app, icon and feature graphic.
- Set ads declaration to Yes for the release containing AdMob; review content rating/target age accordingly.
- Update the public privacy policy to reflect the final enabled ads release, verified retention and actual deletion processing.
- Run closed testing with 12 opted-in testers continuously for 14 days. The Console showed 0 opted-in testers during inspection.

Website: https://vehicle-service-logs.cymbtiote.chatgpt.site/

Privacy: /privacy/ · Support: /support/ · Account deletion: /delete-account/
