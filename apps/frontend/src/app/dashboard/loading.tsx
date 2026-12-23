import Breadcrumbs from "@/components/Breadcrumbs";

export default function Loading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <Breadcrumbs items={[{ label: "Mon Dashboard" }]} />
      <div className="animate-pulse space-y-8">
        {/* Bandeau */}
        <div className="h-40 bg-card rounded-3xl" />
        {/* KPI 4 cols */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-card rounded-2xl" />
          ))}
        </div>
        {/* Placeholders */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[0, 1].map((i) => (
            <div key={i} className="h-40 bg-card rounded-2xl" />
          ))}
        </div>
        {/* Actions rapides */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-16 bg-card rounded-xl" />
          ))}
        </div>
        {/* Recent parts */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="h-56 bg-card rounded-xl" />
          ))}
        </div>
        {/* User info */}
        <div className="h-32 bg-card rounded-2xl" />
      </div>
    </div>
  );
}
