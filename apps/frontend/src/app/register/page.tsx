import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getRegions } from "@/lib/api";
import RegisterForm from "./RegisterForm";

export const metadata: Metadata = {
  title: "Inscription | Tchop Auto",
  description:
    "Créez votre compte Tchop Auto pour acheter et vendre vos pièces auto.",
  robots: { index: false, follow: false },
};

export default async function RegisterPage() {
  const user = await getCurrentUser();
  if (user) redirect("/");

  const regions = await getRegions();
  return <RegisterForm regions={regions} />;
}
