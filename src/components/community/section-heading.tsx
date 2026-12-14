import type { ReactNode } from "react";

export function SectionHeading({ eyebrow, title, description, action, dark = false, align = "right" }: {
  eyebrow: string; title: string; description?: string; action?: ReactNode; dark?: boolean; align?: "right" | "center";
}) {
  return <div className={`section-heading${dark ? " section-heading-dark" : ""}${align === "center" ? " section-heading-center" : ""}`}>
    <div className="section-heading-copy"><span className="section-eyebrow"><i aria-hidden="true" />{eyebrow}</span><h2>{title}</h2>{description && <p>{description}</p>}</div>
    {action && <div className="section-heading-action">{action}</div>}
  </div>;
}
