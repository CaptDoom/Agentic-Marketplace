import { CalendarClock, CheckCircle2, Shield, Wallet } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { TaskRecord } from "@/lib/types";
import { formatDate, formatEth } from "@/lib/utils";

export function TaskCard({
  task,
  onSelect
}: {
  task: TaskRecord;
  onSelect?: (task: TaskRecord) => void;
}) {
  return (
    <Card className="flex h-full flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-white/50">{task.id}</p>
            <h3 className="mt-3 text-lg font-semibold text-white">{task.description}</h3>
          </div>
          <Badge label={task.status} />
        </div>

        <div className="mt-6 grid gap-3 text-sm text-white/70 sm:grid-cols-2">
          <div className="flex items-center gap-2">
            <Wallet className="h-4 w-4 text-brand.green" />
            {formatEth(task.budget)}
          </div>
          <div className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-brand.blue" />
            {formatDate(task.createdAt)}
          </div>
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-brand.purple" />
            {task.requirements.join(", ")}
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-brand.amber" />
            {task.taskType}
          </div>
        </div>
      </div>

      <Button className="mt-6 w-full" variant="secondary" onClick={() => onSelect?.(task)}>
        View details
      </Button>
    </Card>
  );
}
