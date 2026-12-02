import type { Metadata, Viewport } from "next";
import ServiceWorkerRegister from "./components/ServiceWorkerRegister";
import "./globals.css";

export const metadata: Metadata = {
  title: "Unity Signs — La communication sans frontières",
  description: "Découvrez et utilisez la langue des signes française (LSF) avec Unity Signs.",
  applicationName: "Unity Signs",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Unity Signs"
  },
  icons: {
    icon: "/icons/unity-signs.svg",
    apple: "/icons/unity-signs.svg"
  }
};

export const viewport: Viewport = {
  themeColor: "#18332D",
  width: "device-width",
  initialScale: 1
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body>
        <ServiceWorkerRegister />
        {children}
      </body>
    </html>
  );
}
