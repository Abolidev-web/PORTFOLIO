"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, FileCheck2, PackageCheck } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { SectionHeading } from "@/components/ui/section-heading";
import { processSteps } from "@/lib/i18n/dictionaries";
import { cx, formatNumber } from "@/lib/utils";

export function ProcessSection() {
  const { locale, dir, t } = useApp();
  const [active, setActive] = useState(0);
  const steps = processSteps[locale];
  const current = steps[active];
  const Arrow = dir === "rtl" ? ArrowLeft : ArrowRight;

  return (
    <section id="process" className="section process-section">
      <div className="container">
        <SectionHeading eyebrow={t("process.eyebrow")} title={t("process.title")} description={t("process.description")} />
        <div className="process-layout" data-reveal>
          <div className="process-tabs" role="tablist" aria-orientation="vertical" aria-label={t("process.title")}>
            {steps.map((step, index) => (
              <button
                key={step.title}
                id={`process-tab-${index}`}
                type="button"
                role="tab"
                aria-selected={active === index}
                aria-controls={`process-panel-${index}`}
                tabIndex={active === index ? 0 : -1}
                className={cx("process-tab", active === index && "is-active")}
                onClick={() => setActive(index)}
                onKeyDown={(event) => {
                  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                    event.preventDefault();
                    const next = event.key === "ArrowDown" ? (index + 1) % steps.length : (index - 1 + steps.length) % steps.length;
                    setActive(next);
                    document.getElementById(`process-tab-${next}`)?.focus();
                  }
                }}
              >
                <span className="process-tab-number mono">{formatNumber(String(index + 1).padStart(2, "0"), locale)}</span>
                <span>
                  <strong>{step.title}</strong>
                  <small>{step.summary}</small>
                </span>
                <Arrow size={17} />
              </button>
            ))}
          </div>

          <div
            key={`${locale}-${active}`}
            id={`process-panel-${active}`}
            role="tabpanel"
            aria-labelledby={`process-tab-${active}`}
            className="process-panel"
          >
            <div className="process-panel-grid" aria-hidden="true" />
            <div className="process-panel-top">
              <span className="process-step-pill"><FileCheck2 size={15} />{current.duration}</span>
              <span className="mono" dir="ltr">{formatNumber(active + 1, locale)} / {formatNumber(steps.length, locale)}</span>
            </div>
            <div className="process-big-index mono" dir="ltr">0{active + 1}</div>
            <h3>{current.title}</h3>
            <p>{current.detail}</p>
            <div className="process-output">
              <PackageCheck size={20} />
              <div>
                <small>{t("process.output")}</small>
                <strong>{current.output}</strong>
              </div>
            </div>
            <div className="process-progress" aria-hidden="true">
              {steps.map((step, index) => (
                <span key={step.title} className={cx(index <= active && "is-complete")}>
                  {index < active && <CheckCircle2 size={13} />}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
