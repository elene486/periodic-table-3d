import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import nugget from "./copper-nugget.webp";
import { ELEMENTS, ELEMENT_SOURCES, PAGES } from "./elements";
import { FOCUS, TITLE } from "./look";
import PeriodicTable from "./PeriodicTable";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const ready = ELEMENTS.filter(({ symbol }) => PAGES[symbol]).length;

/** The nugget sits in the empty space at the top of the table, or above it on smaller ones. */
function CopperFeature({ className }: { className: string }) {
  return (
    <Link
      href={PAGES.Cu}
      className={`group items-center justify-center gap-[min(1.5rem,5vw)] rounded-2xl ${FOCUS} ${className}`}
    >
      <Image
        src={nugget}
        alt="3D model of a shiny, lumpy copper nugget"
        // Asked for right away and sent as it is. Waiting for the scripts, and for the
        // resizing service, left a hole here for seconds on slow phones.
        loading="eager"
        fetchPriority="high"
        unoptimized
        className="h-auto w-[min(8rem,36vw)] shrink-0 transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none xl:w-[24%]"
      />
      <span className="block max-w-64 min-w-0">
        <span className={`${TITLE} block text-xl text-[#f6c9a4] underline-offset-4 group-hover:underline xl:text-2xl`}>
          Journey into copper
        </span>
        <span className="mt-1 block text-sm leading-snug text-[#cbbcb2]">
          Sink from the nugget to its crystal, one atom and the nucleus.
        </span>
        <span className="mt-1.5 block text-xs text-[#a3948a]">Simulated look</span>
      </span>
    </Link>
  );
}

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-[100rem] py-8 lg:py-10">
      <header className="px-4 lg:px-8">
        <h1 className={`${TITLE} text-4xl tracking-tight lg:text-5xl`}>3D Periodic Table</h1>
        <p className="mt-3 max-w-2xl leading-snug text-[#cbbcb2]">
          See elements up close in 3D, from the sample down to the atom. Every fact shows its source.
          Copper is ready to explore, and the other {ELEMENTS.length - ready} are coming soon.
        </p>
      </header>

      <CopperFeature className="mx-4 mt-6 flex xl:hidden" />

      <section aria-label="Periodic table" className="mt-4 px-3 pb-10 md:px-4 lg:px-8 xl:mt-6">
        <PeriodicTable feature={<CopperFeature className="flex h-full" />} />
      </section>

      <footer className="px-4 text-sm text-[#a3948a] lg:px-8">
        Names and symbols:{" "}
        <a href={ELEMENT_SOURCES.names.url} target="_blank" rel="noreferrer" className={`underline underline-offset-2 hover:text-[#f3ebe5] ${FOCUS}`}>
          {ELEMENT_SOURCES.names.name}
        </a>
        . Positions:{" "}
        <a href={ELEMENT_SOURCES.positions.url} target="_blank" rel="noreferrer" className={`underline underline-offset-2 hover:text-[#f3ebe5] ${FOCUS}`}>
          {ELEMENT_SOURCES.positions.name}
        </a>
        .
      </footer>
    </main>
  );
}
