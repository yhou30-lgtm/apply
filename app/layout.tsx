import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/lib/store";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "APPLY",
  description: "One place to manage your entire university application journey.",
};

// Returning visitors with saved data never see the demo flash: hide until their data is loaded (3s failsafe).
const SAVED_SCRIPT = `try{if(localStorage.getItem("apply.v1")){var h=document.documentElement;h.dataset.saved="1";setTimeout(function(){h.dataset.ready="1"},3000)}}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SAVED_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: `document.documentElement.dataset.js="1"` }} />
      </head>
      <body className="font-sans">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
