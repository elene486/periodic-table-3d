import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Inter, Space_Grotesk } from "next/font/google";
import Journey from "./journey/Journey";
import "./journey/journey.css";
import MoreCopper from "./MoreCopper";

const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-plex-mono" });

export const metadata: Metadata = {
  title: "Journey into copper (Cu)",
  description: "Sink from a copper nugget to its crystal, one atom and the nucleus, with sourced facts for chemistry students.",
};

export const viewport: Viewport = { themeColor: "#17110f", colorScheme: "dark" };

export default function CopperPage() {
  return (
    <main
      className={`${spaceGrotesk.variable} ${inter.variable} ${plexMono.variable} bg-[#17110f] font-(family-name:--font-inter) text-[#f3ebe5]`}
    >
      <Journey />
      <MoreCopper />
    </main>
  );
}
