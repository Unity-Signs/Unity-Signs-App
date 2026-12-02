import type { CapacitorConfig } from "@capacitor/cli";

const productionSiteUrl = "https://unity-signs-app.vercel.app";
const remotePreviewEnabled = process.env.CAPACITOR_REMOTE_PREVIEW === "true";
const configuredUrl = process.env.CAPACITOR_SERVER_URL?.trim() || productionSiteUrl;

if (remotePreviewEnabled) {
  const parsedUrl = new URL(configuredUrl);
  if (parsedUrl.protocol !== "https:") {
    throw new Error("CAPACITOR_SERVER_URL doit utiliser HTTPS.");
  }
}

const config: CapacitorConfig = {
  appId: "com.unitysigns.app",
  appName: "Unity Signs",
  webDir: "mobile-web",
  // Remote loading is intentionally opt-in for previews only.
  // Store releases must package the app UI locally in the native binary.
  server: remotePreviewEnabled
    ? {
        url: configuredUrl,
        cleartext: false
      }
    : undefined,
  plugins: {
    SplashScreen: {
      launchShowDuration: 1800,
      backgroundColor: "#18332D",
      showSpinner: false
    },
    StatusBar: {
      backgroundColor: "#18332D",
      style: "LIGHT"
    }
  }
};

export default config;
