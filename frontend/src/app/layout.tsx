import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Nunito } from "next/font/google";
import { RoleProvider } from "@/context/RoleContext";
import { PlatformProvider } from "@/context/PlatformContext";
import { AppShell } from "@/components/AppShell";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI-Lance — AI Projects & Services Freelancing Platform",
  description:
    "Specialized marketplace connecting organizations with vetted AI engineers across Machine Learning, NLP, Computer Vision, Generative AI, and Data Analytics.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${nunito.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-white text-black">
        <RoleProvider>
          <PlatformProvider>
            <AppShell>{children}</AppShell>
          </PlatformProvider>
        </RoleProvider>
      </body>
    </html>
  );
}
