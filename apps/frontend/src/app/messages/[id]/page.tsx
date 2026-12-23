import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { fetchConversation, fetchConversations } from "@/lib/messages-actions";
import Breadcrumbs from "@/components/Breadcrumbs";
import MessagesListClient from "@/components/messages/MessagesListClient";
import ConversationDetailClient from "@/components/messages/ConversationDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `Conversation #${id} | Tchop Auto`,
    robots: { index: false, follow: false },
  };
}

export default async function ConversationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: idRaw } = await params;
  const id = parseInt(idRaw, 10);
  if (!Number.isFinite(id)) notFound();

  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [convRes, listRes] = await Promise.all([
    fetchConversation(id),
    fetchConversations(),
  ]);

  if (convRes.error || !convRes.data) notFound();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8 flex flex-col h-[calc(100vh-64px)]">
      <Breadcrumbs
        items={[
          { label: "Messages", href: "/messages" },
          { label: `Conversation #${id}` },
        ]}
      />

      <div className="mt-4 flex-1 min-h-0 bg-card border border-border rounded-2xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-[350px_1fr] h-full">
          <aside className="hidden lg:flex border-r border-border overflow-hidden flex-col h-full">
            <MessagesListClient
              initial={listRes.data ?? null}
              error={listRes.error ?? null}
              activeId={id}
            />
          </aside>
          <div className="flex flex-col min-h-0 h-full">
            <ConversationDetailClient initial={convRes.data} />
          </div>
        </div>
      </div>
    </div>
  );
}
