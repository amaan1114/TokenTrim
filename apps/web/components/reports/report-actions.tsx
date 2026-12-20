"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown, Copy, Download, FileJson, Plus, Printer } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import type { PublicReport } from "@/types/api";

function useCopyLink() {
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast("Report link copied");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast("Could not copy. Copy the address bar instead.", "error");
    }
  }
  return { copied, copy };
}

export function ReportActions({ report }: { report: PublicReport }) {
  const { copied, copy } = useCopyLink();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function exportJson() {
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tokentrim-report.json";
    a.click();
    URL.revokeObjectURL(url);
    setOpen(false);
    toast("Report exported as JSON");
  }

  return (
    <div className="flex flex-wrap items-center gap-2 print:hidden">
      <Button variant="secondary" size="sm" onClick={copy} aria-live="polite">
        {copied ? <Check className="text-trim" /> : <Copy />}
        {copied ? "Copied" : "Copy link"}
      </Button>

      <div className="relative" ref={menuRef}>
        <Button
          variant="secondary"
          size="sm"
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <Download />
          Export
          <ChevronDown className={`transition-transform duration-150 ${open ? "rotate-180" : ""}`} />
        </Button>
        <AnimatePresence>
          {open ? (
            <motion.div
              role="menu"
              initial={{ opacity: 0, scale: 0.96, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.14, ease: [0.25, 1, 0.5, 1] }}
              style={{ transformOrigin: "top right" }}
              className="absolute right-0 z-20 mt-1.5 w-52 rounded-control border border-rule bg-surface p-1 shadow-lift"
            >
              <button
                role="menuitem"
                type="button"
                onClick={exportJson}
                className="flex w-full items-center gap-2.5 rounded-[6px] px-3 py-2 text-left text-sm text-ink-2 hover:bg-sunken hover:text-ink"
              >
                <FileJson className="size-4" /> Download JSON
              </button>
              <button
                role="menuitem"
                type="button"
                onClick={() => {
                  setOpen(false);
                  setTimeout(() => window.print(), 50);
                }}
                className="flex w-full items-center gap-2.5 rounded-[6px] px-3 py-2 text-left text-sm text-ink-2 hover:bg-sunken hover:text-ink"
              >
                <Printer className="size-4" /> Print or save as PDF
              </button>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      <ButtonLink href="/analyze" size="sm">
        <Plus />
        New analysis
      </ButtonLink>
    </div>
  );
}

export function ReportFooterActions() {
  const { copied, copy } = useCopyLink();
  return (
    <div className="mt-14 flex flex-col items-start justify-between gap-5 rounded-panel border border-rule bg-surface p-6 sm:flex-row sm:items-center print:hidden">
      <div>
        <p className="text-[15px] font-semibold text-ink">Want to test another scenario?</p>
        <p className="mt-0.5 text-sm text-ink-3">
          Change the model, volume or quality bar and compare the new report against this one.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={copy}>
          {copied ? <Check className="text-trim" /> : <Copy />}
          {copied ? "Link copied" : "Copy report link"}
        </Button>
        <ButtonLink href="/analyze">
          <Plus />
          Start another analysis
        </ButtonLink>
      </div>
    </div>
  );
}
