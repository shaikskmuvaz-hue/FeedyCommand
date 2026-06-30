import { useEffect, useState } from "react";
import { useLocation, useParams } from "wouter";
import { ArrowLeft, Store, Loader2, Trash2, Package, MessageSquare } from "lucide-react";
import { BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { AppShell } from "@/components/AppShell";
import { PlanBadge } from "@/components/PlanBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { fetchShopDetail, updateShopPlan, adminDeleteShop } from "@/lib/api";
import { formatDate, formatRelative } from "@/lib/formatters";
import { supabase } from "@/lib/supabase";

export default function ShopDetailPage() {
  const [, setLocation] = useLocation();
  const params = useParams<{ id: string }>();
  const shopId = params.id;
  const [detail, setDetail] = useState<Awaited<ReturnType<typeof fetchShopDetail>> | null>(null);
  const [loading, setLoading] = useState(true);
  const [planUpdating, setPlanUpdating] = useState(false);

  useEffect(() => {
    if (!shopId) return;
    fetchShopDetail(shopId).then(setDetail).finally(() => setLoading(false));
  }, [shopId]);

  async function handlePlanChange(newPlan: string) {
    if (!shopId) return;
    setPlanUpdating(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      await updateShopPlan(shopId, newPlan, user.id);
      const updated = await fetchShopDetail(shopId);
      setDetail(updated);
    }
    setPlanUpdating(false);
  }

  async function handleDelete() {
    if (!shopId || !detail) return;
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      await adminDeleteShop(shopId, user.id, {
        name: detail.shop.name,
        plan: detail.shop.plan,
        feedbackCount: detail.stats.feedbackThisWeek,
      });
    }
    setLocation("/shops");
  }

  if (loading) {
    return (
      <AppShell title="Shop Detail">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-[#E05A30]" />
        </div>
      </AppShell>
    );
  }

  if (!detail) return null;
  const { shop, items, recentFeedback, stats } = detail;

  return (
    <AppShell
      title={shop.name}
      subtitle={`Shop detail`}
      actions={
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" size="sm" className="rounded-lg gap-1.5" data-testid="button-delete-shop">
              <Trash2 className="h-4 w-4" /> Delete Shop
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete "{shop.name}"?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete the shop and all its data (items, feedback, categories). This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      }
    >
      <div className="space-y-5">
        <Button variant="ghost" size="sm" onClick={() => setLocation("/shops")} className="gap-1 -ml-1 text-stone-500">
          <ArrowLeft className="h-4 w-4" /> Back to shops
        </Button>

        {/* Shop info */}
        <Card className="bg-white rounded-xl border-stone-200 shadow-sm">
          <CardContent className="p-6">
            <div className="flex gap-5 items-start">
              {shop.image_url ? (
                <img src={shop.image_url} alt={shop.name} className="w-20 h-20 rounded-xl object-cover flex-shrink-0" />
              ) : (
                <div className="w-20 h-20 rounded-xl bg-stone-100 flex items-center justify-center flex-shrink-0">
                  <Store className="h-8 w-8 text-stone-400" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-semibold text-stone-900">{shop.name}</h2>
                  <PlanBadge plan={shop.plan} />
                </div>
                {shop.address && <p className="text-sm text-stone-500 mt-1">{shop.address}</p>}
                {shop.phone && <p className="text-sm text-stone-500">{shop.phone}</p>}
                <p className="text-sm text-stone-400 mt-1">Joined {formatDate(shop.created_at)}</p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="text-sm text-stone-500">Plan:</span>
                <Select value={shop.plan} onValueChange={handlePlanChange} disabled={planUpdating}>
                  <SelectTrigger className="w-28 rounded-lg text-sm" data-testid="select-plan">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="free">Free</SelectItem>
                    <SelectItem value="starter">Starter</SelectItem>
                    <SelectItem value="pro">Pro</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Feedback Today", value: stats.feedbackToday, icon: MessageSquare },
            { label: "Feedback This Week", value: stats.feedbackThisWeek, icon: MessageSquare },
            { label: "Total Items", value: stats.totalItems, icon: Package },
          ].map(({ label, value, icon: Icon }) => (
            <Card key={label} className="bg-white rounded-xl border-stone-200 shadow-sm">
              <CardContent className="p-5 flex items-center gap-4">
                <div className="p-2.5 rounded-xl bg-stone-50 text-[#E05A30]">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-2xl font-semibold text-stone-900">{value}</p>
                  <p className="text-xs text-stone-500">{label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Two-column */}
        <div className="grid grid-cols-2 gap-4">
          {/* Menu items */}
          <Card className="bg-white rounded-xl border-stone-200 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold text-stone-700">Menu Items</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 max-h-72 overflow-y-auto">
              {items.length === 0 ? (
                <p className="text-sm text-stone-400 text-center py-4">No items</p>
              ) : items.map((item: Record<string, unknown>) => (
                <div key={item.id as string} className="flex items-center gap-2.5 py-1">
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${item.is_active ? "bg-emerald-500" : "bg-stone-300"}`} />
                  <span className="flex-1 text-sm text-stone-800 truncate">{item.name as string}</span>
                  <span className="text-xs text-stone-400">{item.feedbackCount as number} fb</span>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Top feedback options */}
          <Card className="bg-white rounded-xl border-stone-200 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold text-stone-700">Top Feedback Options</CardTitle>
            </CardHeader>
            <CardContent>
              {stats.topOptions.length === 0 ? (
                <p className="text-sm text-stone-400 text-center py-4">No feedback yet</p>
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={stats.topOptions} layout="vertical" margin={{ left: 8, right: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 10, fill: "#78716c" }} allowDecimals={false} />
                    <YAxis type="category" dataKey="option" tick={{ fontSize: 10, fill: "#78716c" }} width={80} />
                    <Tooltip contentStyle={{ fontSize: 12 }} />
                    <Bar dataKey="count" fill="#E05A30" radius={[0, 4, 4, 0]} name="Count" />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent feedback */}
        <Card className="bg-white rounded-xl border-stone-200 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-stone-700">Recent Feedback</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentFeedback.length === 0 ? (
              <p className="text-sm text-stone-400 text-center py-4">No feedback yet</p>
            ) : recentFeedback.slice(0, 20).map((fb: Record<string, unknown>) => (
              <div key={fb.id as string} className="flex items-start gap-3 py-2 border-b border-stone-50 last:border-0">
                <span className="px-2 py-0.5 rounded-full bg-[#E05A30]/10 text-[#E05A30] text-xs font-medium flex-shrink-0">
                  {fb.selected_option as string}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-stone-500">{(fb.items as Record<string, string>)?.name ?? "—"}</p>
                  {fb.comment && <p className="text-sm text-stone-700 mt-0.5 truncate">{fb.comment as string}</p>}
                </div>
                <span className="text-xs text-stone-400 flex-shrink-0">{formatRelative(fb.created_at as string)}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
