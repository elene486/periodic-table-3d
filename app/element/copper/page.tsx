import type { Metadata } from "next";
import { IBM_Plex_Mono, Inter, Space_Grotesk } from "next/font/google";
import CopperViewer from "./CopperViewer";
import FactsPanel from "./FactsPanel";
import { SOURCES } from "./copperFacts";

const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-plex-mono" });

export const metadata: Metadata = {
  title: "Copper (Cu)",
  description: "A 3D copper nugget you can rotate and zoom, with sourced facts for chemistry students.",
};

export default function CopperPage() {
  return (
    <main
      className={`${spaceGrotesk.variable} ${inter.variable} ${plexMono.variable} bg-[#f6f7f6] font-(family-name:--font-inter) text-neutral-900 lg:grid lg:h-dvh lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:overflow-hidden`}
    >
      <div className="flex h-[65svh] flex-col bg-[radial-gradient(circle_at_50%_45%,#d9dcdb,#a3a9a8)] lg:h-full">
        <h1 className="px-4 pt-4 font-(family-name:--font-space-grotesk) text-4xl font-semibold lg:px-6">Copper</h1>
        <div className="relative min-h-0 flex-1">
          <CopperViewer />
        </div>
        <div className="space-y-1 px-4 pb-4 text-center text-xs leading-relaxed">
          <p className="pointer-coarse:hidden">Drag or use arrow keys to rotate. Scroll or press + and − to zoom.</p>
          <p className="hidden pointer-coarse:block">Swipe sideways to rotate. Pinch to zoom.</p>
          <p>
            Simulated look, based on photos of a real copper nugget. Photo credit:{" "}
            <a href={SOURCES.nuggetPhotos.url} target="_blank" rel="noreferrer" className="whitespace-nowrap underline underline-offset-2">
              {SOURCES.nuggetPhotos.name}
            </a>
          </p>
        </div>
      </div>
      <FactsPanel />
    </main>
  );
}
