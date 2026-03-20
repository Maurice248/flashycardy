import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { dark } from "@clerk/themes";
import { Poppins } from "next/font/google";
import { AuthButtons } from "../components/auth-buttons";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Flashy Cardy Course",
  description: "Interactive flashcard learning platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${poppins.variable} dark`}>
      <body className="font-sans antialiased">
        <ClerkProvider appearance={{ theme: dark }}>
          <TooltipProvider>
            <header className="flex h-14 items-center justify-between border-b border-white/10 bg-[#05070e] px-5 sm:px-8">
              <p className="text-sm font-semibold tracking-wide text-white sm:text-base">
                Flashy Cardy
              </p>
              <AuthButtons />
            </header>
            {children}
            <Toaster />
          </TooltipProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
