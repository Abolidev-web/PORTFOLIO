"use client";

import { FlaskConical } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { cx } from "@/lib/utils";

export function SampleBadge({
  label,
  subtle = false,
  className,
}: {
  label?: string;
  subtle?: boolean;
  className?: string;
}) {
  const { t } = useApp();
  return (
    <span className={cx("sample-badge", subtle && "sample-badge-subtle", className)}>
      <FlaskConical size={12} aria-hidden="true" />
      {label || t("common.sample")}
    </span>
  );
}
