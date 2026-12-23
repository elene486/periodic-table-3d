"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Starts its contents when they are about to scroll into view, and removes them again when they leave. */
export default function WhenSeen({ className, children }: { className: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { rootMargin: "150px" });
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, []);
  return <div ref={box} className={className}>{seen && children}</div>;
}
