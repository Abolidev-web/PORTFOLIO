import { redirect } from "next/navigation";

export const metadata = { title: "اخبار" };
export default function NewsPage() { redirect("/announcements"); }
