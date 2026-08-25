import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useRef } from "react";
import { AppState, type AppStateStatus } from "react-native";
import {
  AdEventType,
  AppOpenAd,
} from "react-native-google-mobile-ads";

import { appOpenAdUnitId, initializeMobileAds } from "./ads";

const LAUNCH_COUNT_KEY = "ads.appOpen.launchCount";
const LAST_SHOWN_AT_KEY = "ads.appOpen.lastShownAt";
const MIN_PREVIOUS_LAUNCHES = 2;
const SHOW_COOLDOWN_MS = 4 * 60 * 60 * 1000;
const AD_EXPIRY_MS = 4 * 60 * 60 * 1000;

export function useAppOpenAd(enabled: boolean, canShow: boolean) {
  const canShowRef = useRef(canShow);

  useEffect(() => {
    canShowRef.current = canShow;
  }, [canShow]);

  useEffect(() => {
    if (!enabled || !appOpenAdUnitId) return;

    let disposed = false;
    let eligible = false;
    let loaded = false;
    let showing = false;
    let loadedAt = 0;
    let previousAppState: AppStateStatus = AppState.currentState;
    let ad: AppOpenAd | undefined;
    let removeAdListeners: Array<() => void> = [];

    const clearAdListeners = () => {
      removeAdListeners.forEach((remove) => remove());
      removeAdListeners = [];
    };

    const loadAd = () => {
      if (disposed || !appOpenAdUnitId) return;

      clearAdListeners();
      loaded = false;
      ad = AppOpenAd.createForAdRequest(appOpenAdUnitId);

      removeAdListeners = [
        ad.addAdEventListener(AdEventType.LOADED, () => {
          loaded = true;
          loadedAt = Date.now();
        }),
        ad.addAdEventListener(AdEventType.CLOSED, () => {
          showing = false;
          void AsyncStorage.setItem(LAST_SHOWN_AT_KEY, String(Date.now()));
          loadAd();
        }),
        ad.addAdEventListener(AdEventType.ERROR, (error) => {
          loaded = false;
          showing = false;
          console.warn("App-open ad failed.", error);
        }),
      ];

      ad.load();
    };

    const maybeShowAd = async () => {
      if (
        disposed ||
        !eligible ||
        !canShowRef.current ||
        !loaded ||
        showing ||
        !ad
      ) {
        return;
      }

      if (Date.now() - loadedAt >= AD_EXPIRY_MS) {
        loadAd();
        return;
      }

      const lastShownAt = Number(
        (await AsyncStorage.getItem(LAST_SHOWN_AT_KEY)) ?? "0",
      );
      if (Date.now() - lastShownAt < SHOW_COOLDOWN_MS) return;

      showing = true;
      loaded = false;
      try {
        await ad.show();
      } catch (error) {
        showing = false;
        console.warn("Unable to show app-open ad.", error);
        loadAd();
      }
    };

    const appStateSubscription = AppState.addEventListener(
      "change",
      (nextState) => {
        const returnedToForeground =
          /inactive|background/.test(previousAppState) && nextState === "active";
        previousAppState = nextState;
        if (returnedToForeground) void maybeShowAd();
      },
    );

    void (async () => {
      const launchCount = Number(
        (await AsyncStorage.getItem(LAUNCH_COUNT_KEY)) ?? "0",
      );
      eligible = launchCount >= MIN_PREVIOUS_LAUNCHES;
      await AsyncStorage.setItem(LAUNCH_COUNT_KEY, String(launchCount + 1));

      if (await initializeMobileAds()) loadAd();
    })();

    return () => {
      disposed = true;
      appStateSubscription.remove();
      clearAdListeners();
    };
  }, [enabled]);
}
