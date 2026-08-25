// Web/type-check fallback. Native bundlers resolve ads.native.ts first.
export const useTestAds = true;
export const bannerAdUnitId: string | undefined = undefined;
export const appOpenAdUnitId: string | undefined = undefined;

export async function initializeMobileAds(): Promise<boolean> {
  return false;
}
