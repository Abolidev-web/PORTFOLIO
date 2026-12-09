import {
  ArrowUpRight,
  Building2,
  CalendarCheck2,
  Code2,
  Database,
  Gauge,
  Layers3,
  MonitorSmartphone,
  PanelsTopLeft,
  PenTool,
  ShoppingBag,
  Sparkles,
  UserRound,
  type LucideIcon,
} from "lucide-react";

const icons: Record<string, LucideIcon> = {
  UserRound,
  ShoppingBag,
  Building2,
  CalendarCheck2,
  Code2,
  PanelsTopLeft,
  PenTool,
  MonitorSmartphone,
  Database,
  Gauge,
  Layers3,
  Sparkles,
  ArrowUpRight,
};

export function ServiceIcon({ name, size = 22 }: { name: string; size?: number }) {
  const Icon = icons[name] || Code2;
  return <Icon size={size} strokeWidth={1.75} aria-hidden="true" />;
}
