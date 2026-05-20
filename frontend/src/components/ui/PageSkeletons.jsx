import Skeleton from '@/components/ui/Skeleton';

export const DashboardPageSkeleton = () => (
  <div className="flex flex-col gap-8">
    <div className="space-y-2">
      <Skeleton variant="text" className="h-8 w-72" />
      <Skeleton variant="text" className="h-4 w-48" />
    </div>
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} variant="stat" />
      ))}
    </div>
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <Skeleton variant="card" className="h-80 lg:col-span-2" />
      <Skeleton variant="card" className="h-80" />
    </div>
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <Skeleton variant="card" className="h-64" />
      <Skeleton variant="card" className="h-64" />
    </div>
  </div>
);

export const CampaignListSkeleton = () => (
  <div className="grid gap-4 md:grid-cols-2">
    {Array.from({ length: 4 }).map((_, i) => (
      <Skeleton key={i} variant="card" className="h-44" />
    ))}
  </div>
);

export const ClientListSkeleton = () => (
  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
    {Array.from({ length: 6 }).map((_, i) => (
      <Skeleton key={i} variant="card" className="h-36" />
    ))}
  </div>
);

export const InvoiceListSkeleton = () => (
  <div className="space-y-4">
    <div className="grid gap-4 sm:grid-cols-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <Skeleton key={i} variant="stat" />
      ))}
    </div>
    {Array.from({ length: 5 }).map((_, i) => (
      <Skeleton key={i} variant="card" className="h-16" />
    ))}
  </div>
);

export const DetailPageSkeleton = () => (
  <div className="space-y-6">
    <Skeleton variant="text" className="h-8 w-64" />
    <Skeleton variant="text" className="h-4 w-96" />
    <Skeleton variant="card" className="h-48" />
    <Skeleton variant="card" className="h-64" />
  </div>
);

export const TeamListSkeleton = () => (
  <div className="space-y-4">
    {Array.from({ length: 4 }).map((_, i) => (
      <div key={i} className="flex items-center gap-4 rounded-2xl p-4" style={{ background: 'var(--bg-subtle)' }}>
        <Skeleton variant="avatar" />
        <div className="flex-1 space-y-2">
          <Skeleton variant="text" className="w-40" />
          <Skeleton variant="text" className="w-56" />
        </div>
      </div>
    ))}
  </div>
);

export const PortalCampaignSkeleton = () => (
  <div className="space-y-4">
    <Skeleton variant="text" className="h-7 w-48" />
    {Array.from({ length: 3 }).map((_, i) => (
      <Skeleton key={i} variant="card" className="h-32" />
    ))}
  </div>
);
