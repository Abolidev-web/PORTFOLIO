import type { ReactNode } from "react";
import { cx } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  align = "split",
  id,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: ReactNode;
  align?: "split" | "center" | "start";
  id?: string;
}) {
  return (
    <div className={cx("section-heading", `section-heading-${align}`)} data-reveal>
      <div className="section-heading-main">
        <p className="eyebrow"><span aria-hidden="true" />{eyebrow}</p>
        <h2 id={id}>{title}</h2>
      </div>
      {(description || action) && (
        <div className="section-heading-aside">
          {description && <p className="section-description">{description}</p>}
          {action}
        </div>
      )}
    </div>
  );
}
