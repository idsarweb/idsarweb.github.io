import type { Metadata } from "next";
import { Oswald, Inter, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { NavBar } from "@/components/shared/NavBar";
import { TournamentProvider } from "@/components/shared/TournamentProvider";

const oswald = Oswald({
  variable: "--font-oswald",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "Mundial Resultados",
  description: "World Cup 2018 Russia — map, standings, and bracket",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${oswald.variable} ${inter.variable} ${ibmPlexMono.variable} antialiased font-body bg-stadium text-midnight`}
      >
        <TournamentProvider>
          <NavBar />
          <main className="min-h-[calc(100vh-4rem)]">{children}</main>
        </TournamentProvider>
      </body>
    </html>
  );
}
