import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { AppShell } from "@/components/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { fetchSignupTrend, fetchFeedbackTrend, fetchDailyTrends } from "@/lib/api";

export default function AnalyticsPage() {
  const [signupTrend30, setSignupTrend30] = useState<{ date: string; value: number }[]>([]);
  const [feedbackTrend30, setFeedbackTrend30] = useState<{ date: string; value: number }[]>([]);
  const [dailyTrends, setDailyTrends] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetchSignupTrend(30),
      fetchFeedbackTrend(30),
      fetchDailyTrends(30),
    ]).then(([st, ft, dt]) => {
      setSignupTrend30(st);
      setFeedbackTrend30(ft);
      setDailyTrends(dt as Record<string, unknown>[]);
    }).finally(() => setLoading(false));
  }, []);

  const cumulativeSignups = signupTrend30.reduce<{ date: string; total: number }[]>((acc, { date, value }) => {
    const prev = acc[acc.length - 1]?.total ?? 0;
    acc.push({ date, total: prev + value });
    return acc;
  }, []);

  const combined = signupTrend30.map((s, i) => ({
    date: s.date,
    signups: s.value,
    feedback: feedbackTrend30[i]?.value ?? 0,
  }));

  const tickFormatter = (v: string) => v.slice(5);

  if (loading) {
    return (
      <AppShell title="Analytics" subtitle="Platform growth and engagement">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-[#E05A30]" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell title="Analytics" subtitle="Platform growth and engagement">
      <Tabs defaultValue="growth">
        <TabsList className="rounded-lg mb-6">
          <TabsTrigger value="growth" className="rounded-md">Growth</TabsTrigger>
          <TabsTrigger value="engagement" className="rounded-md">Engagement</TabsTrigger>
          <TabsTrigger value="health" className="rounded-md">Health</TabsTrigger>
        </TabsList>

        {/* GROWTH */}
        <TabsContent value="growth" className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Card className="bg-white rounded-xl border-stone-200 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold text-stone-700">Daily Signups (30d)</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={signupTrend30}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                    <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#78716c" }} tickFormatter={tickFormatter} />
                    <YAxis tick={{ fontSize: 10, fill: "#78716c" }} allowDecimals={false} />
                    <Tooltip contentStyle={{ fontSize: 12 }} />
                    <Bar dataKey="value" fill="#E05A30" radius={[4, 4, 0, 0]} name="Signups" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="bg-white rounded-xl border-stone-200 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold text-stone-700">Cumulative Shops</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={cumulativeSignups}>
                    <defs>
                      <linearGradient id="cumulGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#E05A30" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#E05A30" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                    <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#78716c" }} tickFormatter={tickFormatter} />
                    <YAxis tick={{ fontSize: 10, fill: "#78716c" }} allowDecimals={false} />
                    <Tooltip contentStyle={{ fontSize: 12 }} />
                    <Area type="monotone" dataKey="total" stroke="#E05A30" fill="url(#cumulGrad)" strokeWidth={2} name="Total Shops" />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ENGAGEMENT */}
        <TabsContent value="engagement" className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Card className="bg-white rounded-xl border-stone-200 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold text-stone-700">Daily Feedback Volume (30d)</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={feedbackTrend30}>
                    <defs>
                      <linearGradient id="fbGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                    <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#78716c" }} tickFormatter={tickFormatter} />
                    <YAxis tick={{ fontSize: 10, fill: "#78716c" }} allowDecimals={false} />
                    <Tooltip contentStyle={{ fontSize: 12 }} />
                    <Area type="monotone" dataKey="value" stroke="#3b82f6" fill="url(#fbGrad)" strokeWidth={2} name="Feedback" />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="bg-white rounded-xl border-stone-200 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold text-stone-700">Feedback vs Signups</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={combined}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                    <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#78716c" }} tickFormatter={tickFormatter} />
                    <YAxis tick={{ fontSize: 10, fill: "#78716c" }} allowDecimals={false} />
                    <Tooltip contentStyle={{ fontSize: 12 }} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Line type="monotone" dataKey="signups" stroke="#E05A30" strokeWidth={2} dot={false} name="Signups" />
                    <Line type="monotone" dataKey="feedback" stroke="#3b82f6" strokeWidth={2} dot={false} name="Feedback" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* HEALTH */}
        <TabsContent value="health" className="space-y-4">
          {dailyTrends.length === 0 ? (
            <Card className="bg-white rounded-xl border-stone-200 shadow-sm">
              <CardContent className="py-16 text-center">
                <p className="text-stone-500 text-sm">No daily snapshots yet.</p>
                <p className="text-stone-400 text-xs mt-1">The scheduled job needs to run at least once.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              <Card className="bg-white rounded-xl border-stone-200 shadow-sm">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold text-stone-700">DAU / MAU</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={220}>
                    <LineChart data={dailyTrends}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                      <XAxis dataKey="snapshot_date" tick={{ fontSize: 10, fill: "#78716c" }} tickFormatter={tickFormatter} />
                      <YAxis tick={{ fontSize: 10, fill: "#78716c" }} allowDecimals={false} />
                      <Tooltip contentStyle={{ fontSize: 12 }} />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                      <Line type="monotone" dataKey="dau" stroke="#E05A30" strokeWidth={2} dot={false} name="DAU" />
                      <Line type="monotone" dataKey="mau" stroke="#3b82f6" strokeWidth={2} dot={false} name="MAU" />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="bg-white rounded-xl border-stone-200 shadow-sm">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold text-stone-700">Activation & Churn Rate</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={220}>
                    <LineChart data={dailyTrends}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                      <XAxis dataKey="snapshot_date" tick={{ fontSize: 10, fill: "#78716c" }} tickFormatter={tickFormatter} />
                      <YAxis tick={{ fontSize: 10, fill: "#78716c" }} tickFormatter={(v: number) => `${(v * 100).toFixed(0)}%`} />
                      <Tooltip contentStyle={{ fontSize: 12 }} formatter={(v: number) => `${(v * 100).toFixed(1)}%`} />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                      <Line type="monotone" dataKey="activation_rate" stroke="#10b981" strokeWidth={2} dot={false} name="Activation" />
                      <Line type="monotone" dataKey="churn_rate" stroke="#ef4444" strokeWidth={2} dot={false} name="Churn" />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </AppShell>
  );
}
