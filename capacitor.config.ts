import type { CapacitorConfig } from "@capacitor/cli";

const serverUrl = process.env.CAPACITOR_SERVER_URL?.trim();

if (serverUrl) {
  const parsedUrl = new URL(serverUrl);
  if (parsedUrl.protocol !== "https:") {
    throw new Error("CAPACITOR_SERVER_URL doit utiliser HTTPS.");
  }
}

const config: CapacitorConfig = {
  appId: "com.unitysigns.app",
  appName: "Unity Signs",
  webDir: "mobile-web",
  server: serverUrl
    ? {
        url: serverUrl,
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
