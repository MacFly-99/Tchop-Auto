import Breadcrumbs from "@/components/Breadcrumbs";

export default function Loading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8 flex flex-col h-[calc(100vh-64px)]">
      <Breadcrumbs items={[{ label: "Messages", href: "/messages" }]} />
      <div className="mt-4 flex-1 min-h-0 bg-card border border-border rounded-2xl overflow-hidden animate-pulse">
        <div className="grid grid-cols-1 lg:grid-cols-[350px_1fr] h-full">
          <div className="hidden lg:block border-r border-border" />
          <div className="p-4 space-y-3">
            <div className="h-16 bg-background rounded-lg" />
            <div className="h-14 bg-background rounded-lg w-2/3" />
            <div className="h-14 bg-background rounded-lg w-2/3 ml-auto" />
            <div className="h-14 bg-background rounded-lg w-2/3" />
          </div>
        </div>
      </div>
    </div>
  );
}
