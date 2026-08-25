import { Platform } from "react-native";
import mobileAds, {
  AdsConsent,
  TestIds,
} from "react-native-google-mobile-ads";

export const useTestAds = process.env.EXPO_PUBLIC_ADS_USE_TEST_IDS !== "false";

const liveBannerId = Platform.select({
  android: process.env.EXPO_PUBLIC_ADMOB_ANDROID_BANNER_ID,
  ios: process.env.EXPO_PUBLIC_ADMOB_IOS_BANNER_ID,
});

export const bannerAdUnitId = useTestAds ? TestIds.BANNER : liveBannerId;

let initializationPromise: Promise<boolean> | undefined;

export function initializeMobileAds(): Promise<boolean> {
  if (initializationPromise) return initializationPromise;

  initializationPromise = (async () => {
    try {
      await AdsConsent.gatherConsent();
    } catch (error) {
      console.warn("Unable to refresh AdMob consent information.", error);
    }

    const { canRequestAds } = await AdsConsent.getConsentInfo();
    if (!canRequestAds) return false;

    await mobileAds().initialize();
    return true;
  })().catch((error) => {
    console.warn("Unable to initialize Google Mobile Ads.", error);
    initializationPromise = undefined;
    return false;
  });

  return initializationPromise;
}
