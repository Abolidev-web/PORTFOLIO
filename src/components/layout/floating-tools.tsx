"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { cx } from "@/lib/utils";

export function FloatingTools() {
  const [visible, setVisible] = useState(false);
  const { t } = useApp();

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 700);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      type="button"
      className={cx("back-to-top", visible && "is-visible")}
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label={t("action.backTop")}
      tabIndex={visible ? 0 : -1}
    >
      <ArrowUp size={18} />
    </button>
  );
}
