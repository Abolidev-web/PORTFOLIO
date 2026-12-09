"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { cx } from "@/lib/utils";

export function CopyButton({ value, className }: { value: string; className?: string }) {
  const { t, notify } = useApp();
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const area = document.createElement("textarea");
      area.value = value;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    setCopied(true);
    notify(t("action.copied"), "success");
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <button type="button" className={cx("copy-button", className)} onClick={copy}>
      {copied ? <Check size={15} /> : <Copy size={15} />}
      <span>{copied ? t("action.copied") : t("action.copy")}</span>
    </button>
  );
}
