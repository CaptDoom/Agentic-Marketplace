import { cn, statusTone } from "@/lib/utils";

const toneClasses = {
  success: "bg-brand.green/15 text-brand.green",
  info: "bg-brand.blue/15 text-brand.blue",
  warning: "bg-brand.amber/15 text-brand.amber",
  danger: "bg-brand.red/15 text-brand.red",
  muted: "bg-white/10 text-white/70"
};

export function Badge({ label, tone }: { label: string; tone?: keyof typeof toneClasses }) {
  const resolvedTone = tone ?? (statusTone(label) as keyof typeof toneClasses);

  return (
    <span
      className={cn(
        "inline-flex min-h-8 items-center rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em]",
        toneClasses[resolvedTone]
      )}
    >
      {label.replace(/_/g, " ")}
    </span>
  );
}
