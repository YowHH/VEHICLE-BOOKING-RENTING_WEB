import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Provider from "@/lib/Provider";
import ReduxProvider from "@/redux/ReduxProvider";
import InitUser from "@/InitUser";
import "leaflet/dist/leaflet.css"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "RYDEX - Smart Vehicle Booking Platform",
  description: "RYDEX is a modern multi-vendor vehicle booking platform where users can easily book cars, bikes, and commercial vehicles. With secure login, verified owners, and transparent pricing, RYDEX makes mobility simple and reliable.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-dvh flex flex-col">
        <Provider>
          <ReduxProvider>
            <InitUser/>
            {children}
          </ReduxProvider>
        </Provider>
      </body>
    </html>
  );
}
