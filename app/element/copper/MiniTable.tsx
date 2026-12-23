"use client";

import { ELEMENTS } from "../../elements";
import { GROUP } from "./copperFacts";
import { FactLine, MONO } from "./FactParts";
import { Sourced } from "./SourcedValue";

const COPPER = ELEMENTS[28];

/** A small periodic table that lights up copper, its group and its period. */
export default function MiniTable() {
  return (
    <div className="space-y-2">
      <div
        role="img"
        aria-label="Small periodic table. Copper is in group 11 with silver and gold, and in period 4, which runs from potassium to krypton."
        className={`${MONO} grid auto-rows-[0.8rem] lg:[@media(max-height:719px)]:auto-rows-[0.68rem] lg:[@media(max-height:719px)]:leading-[0.68rem] grid-cols-[repeat(18,minmax(0,1fr))] gap-[2px] text-center text-[0.6rem] leading-[0.8rem]`}
      >
        {ELEMENTS.map(({ number, symbol, column, row }) => {
          const group = column === COPPER.column && row < 8;
          // Roentgenium is in the group too, but the text is about the three metals you can hold.
          const color =
            number === COPPER.number ? "bg-[#f6c9a4] font-medium text-[#17110f]"
            : group ? "bg-[#d98a5b] text-[#17110f]"
            : row === COPPER.row ? "bg-[#73c7b5]/55"
            : "bg-[#f3ebe5]/10";
          return (
            <span
              key={number}
              style={{ gridColumn: column, gridRow: row, animationDelay: `${(group ? row : column) * 45}ms` }}
              className={`rounded-[2px] ${color} ${group || row === COPPER.row ? "journey-lit" : ""}`}
            >
              {group && number < 100 && symbol}
            </span>
          );
        })}
      </div>
      <p className="flex flex-wrap gap-x-5 text-xs text-[#cbbcb2]">
        <span><span aria-hidden className="mr-1.5 inline-block size-2.5 rounded-[2px] bg-[#d98a5b]" /><Sourced source="positions">Group 11</Sourced></span>
        <span><span aria-hidden className="mr-1.5 inline-block size-2.5 rounded-[2px] bg-[#73c7b5]/55" /><Sourced source="positions">Period 4</Sourced></span>
      </p>
      <FactLine line={GROUP} />
    </div>
  );
}
