"use client";

import { useState } from "react";

export default function CopyButton({ path }: { path: string }) {
  const [message, setMessage] = useState("");

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${path}`);
      setMessage("Copied!");
    } catch {
      setMessage("Could not copy");
    }
  }

  return (
    <span className="inline-flex items-center gap-2">
      <button
        className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-bold text-slate-700 transition hover:border-fuchsia-400 hover:text-fuchsia-700"
        onClick={copyLink}
        type="button"
      >
        Copy
      </button>
      <span aria-live="polite" className="text-xs text-slate-500">
        {message}
      </span>
    </span>
  );
}
