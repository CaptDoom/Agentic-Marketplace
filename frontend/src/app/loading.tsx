import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="container pb-20 pt-10">
      <div className="grid gap-6">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-20 w-full rounded-[2rem]" />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={`stat-${index}`} className="h-40 w-full rounded-[2rem]" />
          ))}
        </div>
      </div>
    </div>
  );
}
