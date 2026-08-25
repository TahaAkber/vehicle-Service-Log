import type { ConfigContext, ExpoConfig } from "expo/config";

const GOOGLE_TEST_APP_IDS = {
  android: "ca-app-pub-3940256099942544~3347511713",
  ios: "ca-app-pub-3940256099942544~1458002511",
};

const isValidAppId = (value: string | undefined) =>
  /^ca-app-pub-\d{16}~\d{10}$/.test(value ?? "");

const isValidAdUnitId = (value: string | undefined) =>
  /^ca-app-pub-\d{16}\/\d{10}$/.test(value ?? "");

export default ({ config }: ConfigContext): ExpoConfig => {
  const useTestAds = process.env.EXPO_PUBLIC_ADS_USE_TEST_IDS !== "false";
  const androidAppId = useTestAds
    ? GOOGLE_TEST_APP_IDS.android
    : process.env.ADMOB_ANDROID_APP_ID;
  const iosAppId = useTestAds
    ? GOOGLE_TEST_APP_IDS.ios
    : process.env.ADMOB_IOS_APP_ID;

  if (!isValidAppId(androidAppId) || !isValidAppId(iosAppId)) {
    throw new Error(
      "Live ads require valid ADMOB_ANDROID_APP_ID and ADMOB_IOS_APP_ID values. " +
        "App IDs use ca-app-pub-XXXXXXXXXXXXXXXX~XXXXXXXXXX format. " +
        "Set both values or use EXPO_PUBLIC_ADS_USE_TEST_IDS=true.",
    );
  }

  if (
    !useTestAds &&
    (!isValidAdUnitId(process.env.EXPO_PUBLIC_ADMOB_ANDROID_BANNER_ID) ||
      !isValidAdUnitId(process.env.EXPO_PUBLIC_ADMOB_IOS_BANNER_ID) ||
      !isValidAdUnitId(process.env.EXPO_PUBLIC_ADMOB_ANDROID_APP_OPEN_ID) ||
      !isValidAdUnitId(process.env.EXPO_PUBLIC_ADMOB_IOS_APP_OPEN_ID))
  ) {
    throw new Error(
      "Live ads require valid Android and iOS banner and app-open ad unit IDs. " +
        "Ad unit IDs use ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX format.",
    );
  }

  return {
    ...config,
    name: config.name ?? "Vehicle Service Logs",
    slug: config.slug ?? "vehicle-service-logs",
    plugins: [
      ...(config.plugins ?? []),
      [
        "react-native-google-mobile-ads",
        {
          androidAppId,
          iosAppId,
          delayAppMeasurementInit: true,
          userTrackingUsageDescription:
            "This identifier will be used to deliver ads that are more relevant to you.",
        },
      ],
    ],
  };
};
