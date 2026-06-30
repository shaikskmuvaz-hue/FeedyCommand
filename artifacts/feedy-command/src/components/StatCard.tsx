import { LucideIcon, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { formatNumber } from "@/lib/formatters";

interface StatCardProps {
  title: string;
  value: number | string;
  subtitle?: string;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
  icon: LucideIcon;
  iconColor?: string;
}

export function StatCard({ title, value, subtitle, trend, trendValue, icon: Icon, iconColor = "text-[#E05A30]" }: StatCardProps) {
  const TrendIcon = trend === "up" ? TrendingUp : trend === "down" ? TrendingDown : Minus;
  const trendColor = trend === "up" ? "text-emerald-600" : trend === "down" ? "text-red-500" : "text-stone-400";

  return (
    <Card className="bg-white rounded-xl border-stone-200 shadow-sm" data-testid="stat-card">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-stone-500">{title}</p>
            <p className="mt-2 text-3xl font-semibold text-stone-900" data-testid="stat-value">
              {typeof value === "number" ? formatNumber(value) : value}
            </p>
            {subtitle && (
              <p className="mt-1 text-xs text-stone-400">{subtitle}</p>
            )}
            {trend && trendValue && (
              <div className={`mt-2 flex items-center gap-1 text-xs font-medium ${trendColor}`}>
                <TrendIcon className="h-3 w-3" />
                <span>{trendValue} vs yesterday</span>
              </div>
            )}
          </div>
          <div className={`p-3 rounded-xl bg-stone-50 ${iconColor}`}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
