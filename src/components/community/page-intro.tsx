import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export function PageIntro({ eyebrow, title, description, breadcrumb = "پایگاه رسمی" }: { eyebrow: string; title: string; description: string; breadcrumb?: string }) {
  return <section className="inner-hero"><div className="container inner-hero-inner"><div className="breadcrumbs"><Link href="/">خانه</Link><ChevronLeft size={13} /><span>{breadcrumb}</span></div><span className="section-eyebrow"><i aria-hidden="true" />{eyebrow}</span><h1>{title}</h1><p>{description}</p><span className="inner-hero-ornament" aria-hidden="true">۞</span></div></section>;
}
