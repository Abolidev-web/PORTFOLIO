import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentManager } from "@/components/admin/content-manager";
import { defaultContentRecord, serializeContent } from "@/lib/db/content-admin";
import { collectionConfigs, isContentCollection } from "@/lib/admin-config";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ collection: string }> }): Promise<Metadata> {
  const { collection } = await params;
  return { title: isContentCollection(collection) ? collectionConfigs[collection].title : "مدیریت محتوا" };
}

export default async function AdminCollectionPage({ params }: { params: Promise<{ collection: string }> }) {
  const { collection } = await params;
  if (!isContentCollection(collection)) notFound();
  return (
    <ContentManager
      key={collection}
      config={collectionConfigs[collection]}
      initialItems={serializeContent(collection)}
      defaults={defaultContentRecord(collection)}
    />
  );
}
