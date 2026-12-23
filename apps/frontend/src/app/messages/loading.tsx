import Breadcrumbs from "@/components/Breadcrumbs";

export default function Loading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8 flex flex-col h-[calc(100vh-64px)]">
      <Breadcrumbs items={[{ label: "Messages" }]} />
      <div className="mt-4 flex-1 min-h-0 bg-card border border-border rounded-2xl overflow-hidden animate-pulse">
        <div className="grid grid-cols-1 lg:grid-cols-[350px_1fr] h-full">
          <div className="border-r border-border space-y-3 p-3">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="h-16 bg-background rounded-lg" />
            ))}
          </div>
          <div className="hidden lg:block" />
        </div>
      </div>
    </div>
  );
}
