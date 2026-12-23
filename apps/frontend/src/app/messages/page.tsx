import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { MessageSquare } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { fetchConversations } from "@/lib/messages-actions";
import Breadcrumbs from "@/components/Breadcrumbs";
import MessagesListClient from "@/components/messages/MessagesListClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Messages | Tchop Auto",
  robots: { index: false, follow: false },
};

export default async function MessagesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { data, error } = await fetchConversations();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8 flex flex-col h-[calc(100vh-64px)]">
      <Breadcrumbs items={[{ label: "Messages" }]} />

      <div className="mt-4 flex-1 min-h-0 bg-card border border-border rounded-2xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-[350px_1fr] h-full">
          <aside className="border-r border-border overflow-hidden flex flex-col h-full">
            <MessagesListClient initial={data ?? null} error={error ?? null} />
          </aside>
          <div className="hidden lg:flex items-center justify-center p-12 text-center">
            <div>
              <MessageSquare className="w-16 h-16 text-foreground/20 mx-auto mb-4" />
              <h2 className="text-xl font-bold text-foreground mb-2">
                Sélectionnez une conversation
              </h2>
              <p className="text-sm text-foreground/60 max-w-xs mx-auto">
                Choisissez une conversation dans la liste à gauche pour
                commencer à échanger avec un vendeur.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
