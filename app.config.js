const app = require('./app.json').expo;

const androidAppId = process.env.EXPO_PUBLIC_ADMOB_ANDROID_APP_ID;
const androidBannerId = process.env.EXPO_PUBLIC_ADMOB_ANDROID_BANNER_ID;
const production = process.env.EAS_BUILD_PROFILE === 'production';
const realId = (value, separator) => new RegExp(`^ca-app-pub-\\d{16}${separator}\\d{10}$`).test(value || '') && !value.startsWith('ca-app-pub-3940256099942544');

if (production && (!realId(androidAppId, '~') || !realId(androidBannerId, '/'))) {
  throw new Error('Production ads require real EXPO_PUBLIC_ADMOB_ANDROID_APP_ID and EXPO_PUBLIC_ADMOB_ANDROID_BANNER_ID. Configure AdMob consent messaging before release.');
}
if (production && process.env.ADMOB_CONSENT_CONFIGURED !== 'true') {
  throw new Error('Enable and verify AdMob Privacy & messaging for Vehicle Service Logs, then set ADMOB_CONSENT_CONFIGURED=true in the production build environment.');
}

module.exports = {
  ...app,
  android: { ...app.android, package: 'com.app.vehicleServiceLog' },
  plugins: [
    ...app.plugins,
    ['react-native-google-mobile-ads', {
      androidAppId: androidAppId || 'ca-app-pub-3940256099942544~3347511713',
      iosAppId: 'ca-app-pub-3940256099942544~1458002511',
      delayAppMeasurementInit: true,
    }],
  ],
};
