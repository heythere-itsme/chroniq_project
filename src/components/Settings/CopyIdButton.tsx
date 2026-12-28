"use client";

import { Check, Copy } from "lucide-react";
import React, { useState } from "react";
import { toast } from "sonner";

export function CopyIdButton({
  value,
  label = "ID",
}: {
  value: string;
  label?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success("Copied ID to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy ID");
    }
  };

  return (
    <div className="inline-flex items-center gap-2 rounded-[8px] border border-white/10 bg-primary-dark/60 px-2.5 py-1.5 max-w-full">
      <span className="text-[10px] font-semibold uppercase tracking-wider text-text-secondary shrink-0 leading-none">
        {label}
      </span>
      <code className="font-mono text-xs text-text-primary/90 truncate">
        {value}
      </code>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={copied ? "Copied ID" : "Copy user ID"}
        title={copied ? "Copied" : "Copy ID"}
        className="inline-flex items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[11px] font-medium text-text-secondary hover:bg-white/5 hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-Selected transition-colors duration-150 shrink-0 cursor-pointer"
      >
        {copied ? (
          <>
            <Check className="size-3.5 text-Selected shrink-0" />
            <span className="text-Selected leading-none">Copied</span>
          </>
        ) : (
          <Copy className="size-3.5 shrink-0" />
        )}
      </button>
    </div>
  );
}
