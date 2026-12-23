import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import nugget from "./copper-nugget.webp";
import { ELEMENTS, ELEMENT_SOURCES, PAGES, type Element } from "./elements";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const TITLE = "font-(family-name:--font-space-grotesk) font-medium";
const MONO = "font-(family-name:--font-plex-mono)";
const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f6c9a4]";

const ready = ELEMENTS.filter(({ symbol }) => PAGES[symbol]).length;

/** The nugget sits in the empty space at the top of the table, or above it on small screens. */
function CopperFeature({ className }: { className: string }) {
  return (
    <Link
      href={PAGES.Cu}
      className={`group items-center justify-center gap-6 rounded-2xl ${FOCUS} ${className}`}
    >
      <Image
        src={nugget}
        alt="3D model of a shiny, lumpy copper nugget"
        sizes="220px"
        className="h-auto w-32 transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none lg:w-[24%]"
      />
      <span className="block max-w-64">
        <span className={`${TITLE} block text-xl text-[#f6c9a4] underline-offset-4 group-hover:underline lg:text-2xl`}>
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

function Tile({ element: { number, symbol, name } }: { element: Element }) {
  const page = PAGES[symbol];
  const text = (
    <span className="@container block">
      <span className={`${MONO} block text-[0.65rem] leading-none`}>{number}</span>
      <span className={`${TITLE} mt-1 block text-xl leading-none`}>{symbol}</span>
      {/* Long names shrink to stay on one line. */}
      <span
        className="mt-1.5 block leading-none tracking-[-0.01em] whitespace-nowrap"
        style={{ fontSize: `clamp(0.5rem, ${(100 / (name.length * 0.62)).toFixed(1)}cqw, 0.7rem)` }}
      >
        {name}
      </span>
    </span>
  );
  if (page)
    return (
      <Link
        href={page}
        className={`block h-full rounded-md bg-[#d98a5b] px-1 py-1.5 text-[#17110f] shadow-[0_0_28px_rgb(217_138_91/0.55)] transition-colors hover:bg-[#f6c9a4] ${FOCUS}`}
      >
        {text}
      </Link>
    );
  return (
    <div className="group relative h-full cursor-default rounded-md border border-[#d98a5b]/20 bg-[#1f1714] px-1 py-1.5 text-[#a3948a] hover:border-[#d98a5b]/50">
      {text}
      <span className="pointer-events-none absolute top-[calc(100%+4px)] left-1/2 z-10 -translate-x-1/2 rounded-md bg-[#f3ebe5] px-2 py-1 text-xs whitespace-nowrap text-[#17110f] opacity-0 transition-opacity duration-150 group-hover:opacity-100">
        Coming soon
      </span>
    </div>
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

      <CopperFeature className="mx-4 mt-6 flex lg:hidden" />

      <section
        aria-label="Periodic table"
        tabIndex={0}
        className={`mt-4 overflow-x-auto px-4 pb-10 lg:mt-6 lg:px-8 ${FOCUS}`}
      >
        <div className="relative min-w-[84rem] lg:min-w-[74rem]">
          <ol className="grid auto-rows-[minmax(4.4rem,auto)] grid-cols-[repeat(18,minmax(0,1fr))] grid-rows-[1.25rem] gap-1">
            {Array.from({ length: 18 }, (_, i) => (
              <li key={i} aria-hidden style={{ gridColumn: i + 1, gridRow: 1 }} className={`${MONO} text-center text-xs text-[#a3948a]`}>
                {i + 1}
              </li>
            ))}
            {ELEMENTS.map((element) => (
              <li
                key={element.number}
                style={{ gridColumn: element.column, gridRow: element.row + 1 }}
                className={element.row > 7 ? "relative top-4" : undefined}
              >
                <Tile element={element} />
              </li>
            ))}
            {["Lanthanoids", "Actinoids"].map((name, i) => (
              <li
                key={name}
                aria-hidden
                style={{ gridColumn: "1 / 3", gridRow: i + 9 }}
                className="relative top-4 flex items-center justify-end pr-3 text-sm text-[#a3948a]"
              >
                {name}
              </li>
            ))}
            <li style={{ gridColumn: "3 / 13", gridRow: "2 / 5" }} className="hidden lg:block">
              <CopperFeature className="flex h-full" />
            </li>
          </ol>
        </div>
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
