import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Store, MessageSquare, Package, Activity, Loader2 } from "lucide-react";
import { AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, ResponsiveContainer, Legend } from "recharts";
import { AppShell } from "@/components/AppShell";
import { StatCard } from "@/components/StatCard";
import { PlanBadge } from "@/components/PlanBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { fetchOverview, fetchSignupTrend, fetchFeedbackTrend, fetchRecentSignups } from "@/lib/api";
import { formatDate } from "@/lib/formatters";

const PIE_COLORS: Record<string, string> = {
  free: "#78716c",
  starter: "#3b82f6",
  pro: "#f59e0b",
};

export default function DashboardPage() {
  const [, setLocation] = useLocation();
  const [overview, setOverview] = useState<Awaited<ReturnType<typeof fetchOverview>> | null>(null);
  const [signupTrend, setSignupTrend] = useState<{ date: string; value: number }[]>([]);
  const [feedbackTrend, setFeedbackTrend] = useState<{ date: string; value: number }[]>([]);
  const [recentSignups, setRecentSignups] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetchOverview(),
      fetchSignupTrend(14),
      fetchFeedbackTrend(14),
      fetchRecentSignups(5),
    ]).then(([ov, st, ft, rs]) => {
      setOverview(ov);
      setSignupTrend(st);
      setFeedbackTrend(ft);
      setRecentSignups(rs as Record<string, unknown>[]);
    }).finally(() => setLoading(false));
  }, []);

  const signupTrend24h = overview
    ? overview.newSignupsToday - overview.newSignupsYesterday
    : 0;
  const feedbackTrend24h = overview
    ? overview.feedbackToday - overview.feedbackYesterday
    : 0;

  return (
    <AppShell title="Dashboard" subtitle="Platform overview">
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-[#E05A30]" />
        </div>
      ) : (
        <div className="space-y-6">
          {/* KPI cards */}
          <div className="grid grid-cols-4 gap-4">
            <StatCard
              title="Total Shops"
              value={overview?.totalShops ?? 0}
              subtitle={`+${overview?.newSignupsToday ?? 0} today`}
              trend={signupTrend24h >= 0 ? "up" : "down"}
              trendValue={`${Math.abs(signupTrend24h)}`}
              icon={Store}
            />
            <StatCard
              title="Total Feedback"
              value={overview?.totalFeedback ?? 0}
              subtitle={`${overview?.feedbackToday ?? 0} today`}
              trend={feedbackTrend24h >= 0 ? "up" : "down"}
              trendValue={`${Math.abs(feedbackTrend24h)}`}
              icon={MessageSquare}
            />
            <StatCard
              title="Active Items"
              value={overview?.totalItems ?? 0}
              icon={Package}
              iconColor="text-blue-500"
            />
            <StatCard
              title="Active Shops 7d"
              value={overview?.activeShops7d ?? 0}
              subtitle="unique shops with feedback"
              icon={Activity}
              iconColor="text-emerald-500"
            />
          </div>

          {/* Charts row */}
          <div className="grid grid-cols-2 gap-4">
            <Card className="bg-white rounded-xl border-stone-200 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold text-stone-700">New Signups (14 days)</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={180}>
                  <AreaChart data={signupTrend}>
                    <defs>
                      <linearGradient id="signupGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#E05A30" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#E05A30" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                    <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#78716c" }} tickFormatter={(v) => v.slice(5)} />
                    <YAxis tick={{ fontSize: 10, fill: "#78716c" }} allowDecimals={false} />
                    <Tooltip contentStyle={{ fontSize: 12 }} />
                    <Area type="monotone" dataKey="value" stroke="#E05A30" fill="url(#signupGradient)" strokeWidth={2} name="Signups" />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="bg-white rounded-xl border-stone-200 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold text-stone-700">Feedback Volume (14 days)</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={180}>
                  <AreaChart data={feedbackTrend}>
                    <defs>
                      <linearGradient id="feedbackGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                    <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#78716c" }} tickFormatter={(v) => v.slice(5)} />
                    <YAxis tick={{ fontSize: 10, fill: "#78716c" }} allowDecimals={false} />
                    <Tooltip contentStyle={{ fontSize: 12 }} />
                    <Area type="monotone" dataKey="value" stroke="#3b82f6" fill="url(#feedbackGradient)" strokeWidth={2} name="Feedback" />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Bottom row */}
          <div className="grid grid-cols-2 gap-4">
            {/* Plan distribution */}
            <Card className="bg-white rounded-xl border-stone-200 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold text-stone-700">Plan Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie
                      data={overview?.planBreakdown ?? []}
                      dataKey="count"
                      nameKey="plan"
                      cx="50%"
                      cy="50%"
                      outerRadius={65}
                      label={({ plan, percent }) => `${plan} ${(percent * 100).toFixed(0)}%`}
                      labelLine={false}
                    >
                      {(overview?.planBreakdown ?? []).map((entry) => (
                        <Cell key={entry.plan} fill={PIE_COLORS[entry.plan] ?? "#ccc"} />
                      ))}
                    </Pie>
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Tooltip contentStyle={{ fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Recent signups */}
            <Card className="bg-white rounded-xl border-stone-200 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold text-stone-700">Recent Signups</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {recentSignups.map((shop) => (
                  <button
                    key={shop.id as string}
                    onClick={() => setLocation(`/shops/${shop.id}`)}
                    className="w-full flex items-center justify-between hover:bg-stone-50 rounded-lg px-2 py-1.5 transition-colors text-left"
                    data-testid={`recent-shop-${shop.id}`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-stone-100 flex items-center justify-center text-stone-600 text-xs font-bold flex-shrink-0">
                        {(shop.name as string)?.[0]?.toUpperCase() ?? "S"}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-stone-900 leading-none">{shop.name as string}</p>
                        <p className="text-xs text-stone-400 mt-0.5">{formatDate(shop.created_at as string)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <PlanBadge plan={shop.plan as string} />
                      <span className="text-xs text-stone-400">{shop.feedbackCount as number} fb</span>
                    </div>
                  </button>
                ))}
                {recentSignups.length === 0 && (
                  <p className="text-sm text-stone-400 text-center py-4">No shops yet</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </AppShell>
  );
}
