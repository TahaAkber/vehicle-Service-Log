import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import {
  BannerAd,
  BannerAdSize,
} from "react-native-google-mobile-ads";

import { bannerAdUnitId, initializeMobileAds } from "../lib/ads";

export default function AdBanner() {
  const [canShowAds, setCanShowAds] = useState(false);

  useEffect(() => {
    let mounted = true;

    void initializeMobileAds().then((ready) => {
      if (mounted) setCanShowAds(ready);
    });

    return () => {
      mounted = false;
    };
  }, []);

  if (!canShowAds || !bannerAdUnitId) return null;

  return (
    <View style={styles.container}>
      <BannerAd
        unitId={bannerAdUnitId}
        size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        onAdFailedToLoad={(error) =>
          console.warn("AdMob banner failed to load.", error)
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    backgroundColor: "#070C18",
  },
});
