import { Badge } from "@/components/ui/badge";

interface PlanBadgeProps {
  plan: string;
}

export function PlanBadge({ plan }: PlanBadgeProps) {
  const variants: Record<string, string> = {
    free: "bg-stone-100 text-stone-700 border-stone-200",
    starter: "bg-blue-50 text-blue-700 border-blue-200",
    pro: "bg-amber-50 text-amber-700 border-amber-200",
  };

  const labels: Record<string, string> = {
    free: "Free",
    starter: "Starter",
    pro: "Pro",
  };

  const key = (plan ?? "free").toLowerCase();
  const className = variants[key] ?? variants.free;
  const label = labels[key] ?? plan;

  return (
    <Badge
      className={`rounded-full text-xs font-medium border px-2 py-0.5 ${className}`}
      data-testid={`plan-badge-${key}`}
    >
      {label}
    </Badge>
  );
}
