"use client";

/**
 * Google's search suggestions, shown unchanged with every answer Wis grounded in Google Search (Google's terms
 * require it). Rendered in a sandboxed frame so Google's markup can't touch Wisdawn; tapping a suggestion opens Google
 * in a new tab.
 */
export function SearchSuggestions({ html, className }: { html: string; className?: string }) {
  const doc = `<!doctype html><html><head><meta charset="utf-8"><base target="_blank"><meta name="color-scheme" content="light dark"></head><body style="margin:0;background:transparent">${html}</body></html>`;
  return <iframe title="Google Search suggestions" srcDoc={doc} sandbox="allow-popups allow-popups-to-escape-sandbox" className={className ?? "mt-2 block h-[58px] w-full rounded-xl border-0 bg-transparent"} />;
}
