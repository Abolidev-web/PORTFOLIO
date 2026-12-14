import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CommunityManager } from "@/components/admin/community-manager";
import { canManageCollection, getCommunityRole } from "@/lib/community/permissions";
import { listAdminCollection, type CommunityCollection } from "@/lib/community/repository";
import { getCurrentAdmin } from "@/lib/security/auth";

export const dynamic = "force-dynamic";
const collections = new Set<CommunityCollection>(["announcements", "events", "media", "staff", "messages", "pledges", "donations"]);
function isCollection(value: string): value is CommunityCollection { return collections.has(value as CommunityCollection); }

export async function generateMetadata({ params }: { params: Promise<{ collection: string }> }): Promise<Metadata> {
  const { collection } = await params;
  return { title: isCollection(collection) ? collection : "مدیریت محتوا" };
}

export default async function AdminCollectionPage({ params }: { params: Promise<{ collection: string }> }) {
  const { collection } = await params;
  if (!isCollection(collection)) notFound();
  const admin = await getCurrentAdmin();
  if (!admin || !canManageCollection(getCommunityRole(admin.id), collection, "read")) notFound();
  return <CommunityManager key={collection} collection={collection} initialItems={listAdminCollection(collection)} />;
}
