import { useEffect, useState, type PropsWithChildren } from 'react';
import { Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import mobileAds, { AdsConsent, AdsConsentPrivacyOptionsRequirementStatus, BannerAd, BannerAdSize, TestIds } from 'react-native-google-mobile-ads';

const productionUnit = process.env.EXPO_PUBLIC_ADMOB_ANDROID_BANNER_ID;
const unitId = __DEV__ ? TestIds.ADAPTIVE_BANNER : productionUnit;
let initialization: Promise<boolean> | undefined;

async function prepareAds() {
  const consent = await AdsConsent.gatherConsent();
  if (!consent.canRequestAds) return false;
  await mobileAds().initialize();
  return true;
}

export default function MonetizedScreen({ children }: PropsWithChildren) {
  const [ready, setReady] = useState(false);
  const [privacyRequired, setPrivacyRequired] = useState(false);
  const [privacyBusy, setPrivacyBusy] = useState(false);
  const [generation, setGeneration] = useState(0);

  useEffect(() => {
    if (!unitId) return;
    let active = true;
    initialization ??= prepareAds().catch(() => {
      initialization = undefined;
      return false;
    });
    initialization.then(async (allowed) => {
      const info = await AdsConsent.getConsentInfo();
      if (active) {
        setReady(allowed);
        setPrivacyRequired(info.privacyOptionsRequirementStatus === AdsConsentPrivacyOptionsRequirementStatus.REQUIRED);
      }
    }).catch(() => undefined);
    return () => { active = false; };
  }, []);

  const privacyOptions = async () => {
    setPrivacyBusy(true);
    setReady(false);
    try {
      const info = await AdsConsent.showPrivacyOptionsForm();
      if (info.canRequestAds) await mobileAds().initialize();
      setGeneration((value) => value + 1);
      setReady(info.canRequestAds);
      setPrivacyRequired(info.privacyOptionsRequirementStatus === AdsConsentPrivacyOptionsRequirementStatus.REQUIRED);
    } catch {
      Alert.alert('Privacy choices unavailable', 'Please try again later. Ads will stay hidden on this screen.');
    } finally {
      setPrivacyBusy(false);
    }
  };

  return (
    <View style={styles.screen}>
      <View style={styles.content}>{children}</View>
      {(ready || privacyRequired) && unitId ? (
        <View style={styles.adArea}>
          {ready && <><Text style={styles.label}>Advertisement</Text><BannerAd key={generation} unitId={unitId} size={BannerAdSize.LARGE_ANCHORED_ADAPTIVE_BANNER} onAdFailedToLoad={() => setReady(false)} /></>}
          {privacyRequired && <Pressable disabled={privacyBusy} accessibilityRole="button" onPress={privacyOptions} style={styles.privacy}><Text style={styles.link}>Ad privacy choices</Text></Pressable>}
        </View>
      ) : null}
      <Pressable accessibilityRole="link" onPress={() => Linking.openURL('https://vehicle-service-logs.cymbtiote.chatgpt.site/privacy/')} style={styles.policy}><Text style={styles.link}>Privacy & support</Text></Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#070C18' },
  content: { flex: 1 },
  adArea: { alignItems: 'center', paddingTop: 24, paddingBottom: 16, borderTopWidth: 1, borderTopColor: '#243047' },
  label: { color: '#A8B5C9', fontSize: 12, marginBottom: 8 },
  privacy: { paddingHorizontal: 16, paddingVertical: 12, minHeight: 44 },
  policy: { alignItems: 'center', minHeight: 44, padding: 10 },
  link: { color: '#92DDF3', fontSize: 14 },
});
