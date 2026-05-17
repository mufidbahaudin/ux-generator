import { Geist, Geist_Mono } from "next/font/google"; // Keep font names for consistency with next.js
import "./globals.css";
import Script from "next/script";

// Rename font instances
const fontSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const fontMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Atomic Design Automation System", 
  description: "Automated UI Generator utilizing Atomic Design Principles",
};

export default function AppLayout({ children }) {
  return (
    <html lang="en">
      <head>
        {/* Tailwind CDN for quick styling */}
        <script src="https://unpkg.com/@tailwindcss/browser@4"></script>
      </head>
      <body
        className={`${fontSans.variable} ${fontMono.variable} antialiased`}
      >
        {/* StackBlitz SDK for Opening Projects */}
        <Script 
          src="https://unpkg.com/@stackblitz/sdk/bundles/sdk.umd.js" 
          strategy="beforeInteractive"
        />
        {children}
      </body>
    </html>
  );
}
