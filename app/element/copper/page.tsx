import type { Metadata } from "next";
import Journey from "./journey/Journey";
import "./journey/journey.css";
import MoreCopper from "./MoreCopper";

export const metadata: Metadata = {
  title: "Journey into copper (Cu)",
  description: "Sink from a copper nugget to its crystal, one atom and the nucleus, with sourced facts for chemistry students.",
  alternates: { canonical: "/element/copper" },
};

export default function CopperPage() {
  return (
    <main className="bg-[#17110f] font-(family-name:--font-inter) text-[#f3ebe5]">
      <Journey />
      <MoreCopper />
    </main>
  );
}
