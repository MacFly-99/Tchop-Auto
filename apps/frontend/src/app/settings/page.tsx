import { getCurrentUser } from "@/lib/auth";
import { getRegions } from "@/lib/api";
import { redirect } from "next/navigation";
import SettingsClient from "./SettingsClient";

export const metadata = {
  title: "Paramètres | Tchop Auto",
  robots: { index: false, follow: false },
};

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const regions = await getRegions();
  return <SettingsClient user={user} regions={regions} />;
}
