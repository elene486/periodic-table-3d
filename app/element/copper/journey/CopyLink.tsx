"use client";

import { useEffect, useState } from "react";
import { linkToLevel } from "./address";

export default function CopyLink({ level }: { level: number }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    const link = linkToLevel(level);
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      // Some browsers don't allow copying. Then show the link, ready to copy by hand.
      window.prompt("Copy this link:", link);
    }
  }

  return (
    <>
      <button
        type="button"
        aria-label="Copy link to this level"
        title="Copy link to this level"
        onClick={copy}
        className="flex h-9 min-w-9 items-center justify-center gap-1.5 rounded-full border border-[#f3ebe5]/30 bg-[#17110f]/70 text-sm whitespace-nowrap text-[#f3ebe5] hover:border-[#f6c9a4] focus-visible:outline-2 focus-visible:outline-[#f6c9a4] max-md:size-[44px] max-md:min-w-0 lg:px-3"
      >
        {copied ? (
          <span aria-hidden>✓</span>
        ) : (
          <svg aria-hidden viewBox="0 0 16 16" className="size-[16px]" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M6.5 9.5a2.8 2.8 0 0 0 4 0l2.3-2.3a2.8 2.8 0 0 0-4-4L8 4M9.5 6.5a2.8 2.8 0 0 0-4 0L3.2 8.8a2.8 2.8 0 0 0 4 4L8 12" />
          </svg>
        )}
        <span className="max-lg:hidden">{copied ? "Copied" : "Copy link"}</span>
      </button>
      <span role="status" className={copied ? "absolute right-0 bottom-full mb-2 rounded-lg bg-[#f3ebe5] px-3 py-1.5 text-sm text-[#17110f] lg:sr-only" : "sr-only"}>
        {copied && "Copied"}
      </span>
    </>
  );
}
