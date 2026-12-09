import type { Metadata } from "next";
import { SettingsManager } from "@/components/admin/settings-manager";
import { getSettings } from "@/lib/db/repositories";
import { notificationConfiguration } from "@/lib/notifications/service";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "تنظیمات و امنیت" };

export default function AdminSettingsPage() {
  const config = notificationConfiguration();
  return (
    <SettingsManager
      initialSettings={getSettings()}
      integrations={{
        ...config,
        resendKeyPresent: Boolean(process.env.RESEND_API_KEY),
        kavenegarKeyPresent: Boolean(process.env.KAVENEGAR_API_KEY),
      }}
    />
  );
}
