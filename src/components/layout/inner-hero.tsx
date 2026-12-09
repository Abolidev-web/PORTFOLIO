import type { ReactNode } from "react";

export function InnerHero({
  eyebrow,
  title,
  description,
  aside,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  aside?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="inner-hero">
      <div className="inner-hero-grid" aria-hidden="true" />
      <div className="inner-hero-glow" aria-hidden="true" />
      <div className="container inner-hero-layout">
        <div data-reveal>
          <p className="eyebrow"><span />{eyebrow}</p>
          <h1>{title}</h1>
          <p className="inner-hero-description">{description}</p>
          {children}
        </div>
        {aside && <div className="inner-hero-aside" data-reveal>{aside}</div>}
      </div>
    </section>
  );
}
