import type { Metadata } from "next";

import "../globals.css"
import I18nProvider from "@/lib/i18n";
import '../../../public/fonts/style.css';
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const revalidate = 3600;

export async function generateStaticParams() {
  return [{ projectName: "sokkhem" }];
}

export async function generateMetadata({ params }: { params: { projectName: string } }): Promise<Metadata> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2500);
    const response = await fetch(`http://localhost:8080/911_trpanglomhel/api/DriverController/setting`, {
      next: { revalidate: 3600 },
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    if (!response.ok) throw new Error("Failed to fetch metadata");
    const data: any = await response.json();
    return {
      title: data.site_name || "Sokkhem មីហឹរ",
      icons: data.logo
        ? `http://localhost:8080/911_trpanglomhel/assets/uploads/logos/${data.logo}`
        : "/default-icon.png",
    };
  } catch (error) {
    // Return fast fallback metadata if upstream times out or fails
    return {
      title: "Sokkhem មីហឹរ",
      icons: "/default-icon.png"
    };
  }
}

export default function RootLayout({
  params,
  children,
}: Readonly<{
  params: { projectName: string }
  children: React.ReactNode;
}>) {
  return (
    <html lang="kh" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://trpanglomhel.tsdpos.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://trpanglomhel.tsdpos.com" />
      </head>
      <body className="m-auto max-w-[575px]">
        <div className=" h-screen bg-white overflow-auto max-w-[575px] w-full ">
          <I18nProvider>

            <ToastContainer position="top-center" />
            {children}
          </I18nProvider>
        </div>
      </body>
    </html>
  );
}
