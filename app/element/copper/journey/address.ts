// Links such as ?level=atom open the page at that level.

import { LEVELS } from "./view";

/** The level named in the address, or null when there is none we know. */
export function levelInAddress() {
  const id = new URLSearchParams(window.location.search).get("level");
  const level = LEVELS.findIndex((item) => item.id === id);
  return level < 0 ? null : level;
}

/** Changes the address without adding a step to the browser's Back button. */
export function putLevelInAddress(level: number | null) {
  const url = new URL(window.location.href);
  if (level === null) url.searchParams.delete("level");
  else {
    url.searchParams.set("level", LEVELS[level].id);
    url.hash = "";
  }
  if (url.href !== window.location.href) window.history.replaceState(null, "", url);
}

export function linkToLevel(level: number) {
  return `${window.location.origin}${window.location.pathname}?level=${LEVELS[level].id}`;
}
