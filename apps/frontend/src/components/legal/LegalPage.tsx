import type { ReactNode } from "react";

export default function LegalPage({
  title,
  lastUpdated,
  children,
}: {
  title: string;
  lastUpdated: string;
  children: ReactNode;
}) {
  return (
    <article className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm">
      <header className="mb-8 pb-6 border-b border-border">
        <h1 className="text-3xl font-black text-foreground">{title}</h1>
        <p className="text-sm text-foreground/60 mt-2">
          Dernière mise à jour : {lastUpdated}
        </p>
      </header>
      <div className="prose prose-sm sm:prose-base max-w-none space-y-6 text-foreground/80">
        {children}
      </div>
    </article>
  );
}
