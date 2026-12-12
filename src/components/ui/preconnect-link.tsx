"use client";

import type { ComponentPropsWithoutRef } from "react";
import { preconnect } from "react-dom";

// Warm only the origin as the link approaches the viewport. Navigation stays native.
function preconnectWhenNear(link: HTMLAnchorElement | null) {
  if (!link || link.protocol !== "https:" || typeof IntersectionObserver === "undefined") return;

  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    preconnect(link.origin);
  }, { rootMargin: "200px 0px" });

  observer.observe(link);
  return () => observer.disconnect();
}

export function PreconnectLink(props: ComponentPropsWithoutRef<"a">) {
  return <a {...props} ref={preconnectWhenNear} />;
}
