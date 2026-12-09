"use client";

import { Printer } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";

export function PrintButton({ className = "button button-primary" }: { className?: string }) {
  const { t } = useApp();
  return (
    <button type="button" className={className} onClick={() => window.print()}>
      <Printer size={17} />
      {t("action.print")}
    </button>
  );
}
