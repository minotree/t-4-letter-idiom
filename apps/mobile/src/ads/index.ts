import { Capacitor, registerPlugin } from '@capacitor/core';
import { AdMob, BannerAdPosition, BannerAdSize, BannerAdPluginEvents, InterstitialAdPluginEvents } from '@capacitor-community/admob';
import { createAdsController, type AdConfig } from './controller';

const Configuration = registerPlugin<{ getConfig(): Promise<AdConfig> }>('AdsConfiguration');
let config: AdConfig;
const native = Capacitor.getPlatform() === 'android';
export const androidAds = native ? createAdsController({
  async configure() {
    config ??= await Configuration.getConfig();
  },
  consent() {
    return AdMob.requestConsentInfo(config.testing ? { testDeviceIdentifiers: config.testDevices } : {});
  },
  form: () => AdMob.showConsentForm(),
  privacy: () => AdMob.showPrivacyOptionsForm(),
  initialize: () => AdMob.initialize({ initializeForTesting: config.testing, testingDevices: config.testing ? config.testDevices : [] }),
  prepare: () => AdMob.prepareInterstitial({ adId: config.interstitial, isTesting: config.testing }),
  show: () => AdMob.showInterstitial(),
  banner: () => AdMob.showBanner({
    adId: config.banner, isTesting: config.testing,
    adSize: BannerAdSize.ADAPTIVE_BANNER, position: BannerAdPosition.BOTTOM_CENTER,
    margin: Math.ceil(document.querySelector('.bottom-nav')?.getBoundingClientRect().height ?? 80),
  }),
  removeBanner: () => AdMob.removeBanner(),
  interruptAudio: () => window.dispatchEvent(new Event('idioms-audio-interrupt')),
  on: (event, listener) => event === BannerAdPluginEvents.SizeChanged
    ? AdMob.addListener(BannerAdPluginEvents.SizeChanged, listener)
    : event === BannerAdPluginEvents.FailedToLoad
      ? AdMob.addListener(BannerAdPluginEvents.FailedToLoad, () => listener())
      : AdMob.addListener(event as InterstitialAdPluginEvents.Dismissed, () => listener()),
}) : undefined;
