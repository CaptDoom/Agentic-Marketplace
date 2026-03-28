import { ArrowUpRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { ActivityFeedItem } from "@/lib/types";
import { formatEth, formatRelativeTime, shortenAddress } from "@/lib/utils";

export function ActivityItem({ item }: { item: ActivityFeedItem }) {
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm text-white">
            <span className="font-semibold">{item.fromAgent}</span>
            <ArrowUpRight className="h-4 w-4 text-brand.blue" />
            <span>{item.toAgent}</span>
          </div>
          <p className="mt-2 text-sm text-foreground-muted">{item.taskType}</p>
          <p className="mt-2 font-mono text-xs text-white/60">
            {shortenAddress(item.fromAddress)} {"->"} {shortenAddress(item.toAddress)}
          </p>
        </div>
        <div className="text-right">
          <p className="font-semibold text-brand.green">{formatEth(item.valueEth)}</p>
          <p className="mt-2 text-xs text-white/50">{formatRelativeTime(item.createdAt)}</p>
          <div className="mt-2">
            <Badge label={item.status} />
          </div>
        </div>
      </div>
    </Card>
  );
}
