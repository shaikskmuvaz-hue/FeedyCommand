import { supabase } from "./supabase";

// ─── Overview ────────────────────────────────────────────────────────────────

export async function fetchOverview() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStr = today.toISOString();

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString();

  const sevenDaysAgo = new Date(today);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const [
    { count: totalShops },
    { count: totalFeedback },
    { count: totalItems },
    { count: feedbackToday },
    { count: feedbackYesterday },
    { count: newSignupsToday },
    { count: newSignupsYesterday },
    planBreakdownResult,
    activeShopsResult,
  ] = await Promise.all([
    supabase.from("shops").select("*", { count: "exact", head: true }),
    supabase.from("feedback").select("*", { count: "exact", head: true }),
    supabase.from("items").select("*", { count: "exact", head: true }).eq("is_active", true),
    supabase.from("feedback").select("*", { count: "exact", head: true }).gte("created_at", todayStr),
    supabase.from("feedback").select("*", { count: "exact", head: true }).gte("created_at", yesterdayStr).lt("created_at", todayStr),
    supabase.from("shops").select("*", { count: "exact", head: true }).gte("created_at", todayStr),
    supabase.from("shops").select("*", { count: "exact", head: true }).gte("created_at", yesterdayStr).lt("created_at", todayStr),
    supabase.from("shops").select("plan"),
    supabase.from("feedback").select("shop_id").gte("created_at", sevenDaysAgo.toISOString()),
  ]);

  const planMap: Record<string, number> = {};
  for (const row of (planBreakdownResult.data ?? [])) {
    const plan = row.plan ?? "free";
    planMap[plan] = (planMap[plan] ?? 0) + 1;
  }
  const planBreakdown = Object.entries(planMap).map(([plan, count]) => ({ plan, count }));

  const uniqueActiveShops = new Set((activeShopsResult.data ?? []).map((r: { shop_id: string }) => r.shop_id)).size;

  return {
    totalShops: totalShops ?? 0,
    totalFeedback: totalFeedback ?? 0,
    totalItems: totalItems ?? 0,
    feedbackToday: feedbackToday ?? 0,
    feedbackYesterday: feedbackYesterday ?? 0,
    newSignupsToday: newSignupsToday ?? 0,
    newSignupsYesterday: newSignupsYesterday ?? 0,
    activeShops7d: uniqueActiveShops,
    planBreakdown,
  };
}

// ─── Shops ───────────────────────────────────────────────────────────────────

export async function fetchShops({
  page = 1,
  limit = 20,
  search = "",
  plan = "",
}: {
  page?: number;
  limit?: number;
  search?: string;
  plan?: string;
}) {
  let query = supabase.from("shops").select("*", { count: "exact" });

  if (search) {
    query = query.or(`name.ilike.%${search}%,address.ilike.%${search}%`);
  }
  if (plan && plan !== "all") {
    query = query.eq("plan", plan);
  }

  query = query.order("created_at", { ascending: false });
  query = query.range((page - 1) * limit, page * limit - 1);

  const { data, count, error } = await query;
  if (error) throw error;

  const shopIds = (data ?? []).map((s: { id: string }) => s.id);

  let feedbackCounts: Record<string, number> = {};
  let itemCounts: Record<string, number> = {};

  if (shopIds.length > 0) {
    const [feedbackRes, itemRes] = await Promise.all([
      supabase.from("feedback").select("shop_id").in("shop_id", shopIds),
      supabase.from("items").select("shop_id").in("shop_id", shopIds),
    ]);

    for (const row of (feedbackRes.data ?? [])) {
      feedbackCounts[row.shop_id] = (feedbackCounts[row.shop_id] ?? 0) + 1;
    }
    for (const row of (itemRes.data ?? [])) {
      itemCounts[row.shop_id] = (itemCounts[row.shop_id] ?? 0) + 1;
    }
  }

  const enriched = (data ?? []).map((shop: Record<string, unknown>) => ({
    ...shop,
    feedbackCount: feedbackCounts[shop.id as string] ?? 0,
    itemCount: itemCounts[shop.id as string] ?? 0,
  }));

  return { data: enriched, total: count ?? 0, page, limit };
}

export async function fetchShopDetail(shopId: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const weekAgo = new Date(today);
  weekAgo.setDate(weekAgo.getDate() - 7);

  const [shopRes, itemsRes, feedbackRes, feedbackTodayRes, feedbackWeekRes] = await Promise.all([
    supabase.from("shops").select("*").eq("id", shopId).single(),
    supabase.from("items").select("*").eq("shop_id", shopId).order("sort_order"),
    supabase.from("feedback").select("*, items(name)").eq("shop_id", shopId).order("created_at", { ascending: false }).limit(20),
    supabase.from("feedback").select("*", { count: "exact", head: true }).eq("shop_id", shopId).gte("created_at", today.toISOString()),
    supabase.from("feedback").select("*", { count: "exact", head: true }).eq("shop_id", shopId).gte("created_at", weekAgo.toISOString()),
  ]);

  if (shopRes.error) throw shopRes.error;

  const allFeedback = feedbackRes.data ?? [];
  const optionMap: Record<string, number> = {};
  for (const fb of allFeedback) {
    if (fb.selected_option) {
      optionMap[fb.selected_option] = (optionMap[fb.selected_option] ?? 0) + 1;
    }
  }
  const topOptions = Object.entries(optionMap)
    .map(([option, count]) => ({ option, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  const itemFeedbackMap: Record<string, number> = {};
  for (const fb of allFeedback) {
    if (fb.item_id) {
      itemFeedbackMap[fb.item_id] = (itemFeedbackMap[fb.item_id] ?? 0) + 1;
    }
  }

  const items = (itemsRes.data ?? []).map((item: Record<string, unknown>) => ({
    ...item,
    feedbackCount: itemFeedbackMap[item.id as string] ?? 0,
  }));

  return {
    shop: shopRes.data,
    items,
    recentFeedback: allFeedback,
    stats: {
      feedbackToday: feedbackTodayRes.count ?? 0,
      feedbackThisWeek: feedbackWeekRes.count ?? 0,
      totalItems: items.length,
      topOptions,
    },
  };
}

// ─── Feedback ────────────────────────────────────────────────────────────────

export async function fetchAllFeedback({
  page = 1,
  limit = 30,
}: {
  page?: number;
  limit?: number;
}) {
  const { data, count, error } = await supabase
    .from("feedback")
    .select("*, shops(name, id), items(name)", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * limit, page * limit - 1);

  if (error) throw error;
  return { data: data ?? [], total: count ?? 0, page, limit };
}

// ─── Analytics ───────────────────────────────────────────────────────────────

export async function fetchSignupTrend(days = 14) {
  const from = new Date();
  from.setDate(from.getDate() - days);

  const { data, error } = await supabase
    .from("shops")
    .select("created_at")
    .gte("created_at", from.toISOString());

  if (error) throw error;

  const map: Record<string, number> = {};
  for (let i = 0; i < days; i++) {
    const d = new Date(from);
    d.setDate(d.getDate() + i);
    map[d.toISOString().slice(0, 10)] = 0;
  }

  for (const row of (data ?? [])) {
    const key = row.created_at.slice(0, 10);
    if (key in map) map[key] = (map[key] ?? 0) + 1;
  }

  return Object.entries(map).map(([date, value]) => ({ date, value }));
}

export async function fetchFeedbackTrend(days = 14) {
  const from = new Date();
  from.setDate(from.getDate() - days);

  const { data, error } = await supabase
    .from("feedback")
    .select("created_at")
    .gte("created_at", from.toISOString());

  if (error) throw error;

  const map: Record<string, number> = {};
  for (let i = 0; i < days; i++) {
    const d = new Date(from);
    d.setDate(d.getDate() + i);
    map[d.toISOString().slice(0, 10)] = 0;
  }

  for (const row of (data ?? [])) {
    const key = row.created_at.slice(0, 10);
    if (key in map) map[key] = (map[key] ?? 0) + 1;
  }

  return Object.entries(map).map(([date, value]) => ({ date, value }));
}

export async function fetchDailyTrends(days = 30) {
  const from = new Date();
  from.setDate(from.getDate() - days);

  const { data, error } = await supabase
    .from("daily_snapshots")
    .select("*")
    .gte("snapshot_date", from.toISOString().slice(0, 10))
    .order("snapshot_date");

  if (error) throw error;
  return data ?? [];
}

export async function fetchFeatureAdoption() {
  const { data, error } = await supabase.rpc("admin_get_feature_adoption");
  if (error) throw error;
  return data ?? [];
}

// ─── Mutations ───────────────────────────────────────────────────────────────

export async function updateShopPlan(shopId: string, plan: string, adminUserId: string) {
  const { error } = await supabase.rpc("admin_update_shop_plan", {
    p_shop_id: shopId,
    p_new_plan: plan,
  });
  if (error) throw error;

  await supabase.from("admin_audit_log").insert({
    admin_user_id: adminUserId,
    action: "update_plan",
    target_table: "shops",
    target_id: shopId,
    details: { new_plan: plan },
  });
}

export async function adminDeleteShop(
  shopId: string,
  adminUserId: string,
  shopDetails: { name: string; plan: string; feedbackCount: number }
) {
  await supabase.from("admin_audit_log").insert({
    admin_user_id: adminUserId,
    action: "delete_shop",
    target_table: "shops",
    target_id: shopId,
    details: shopDetails,
  });

  const { error } = await supabase.rpc("admin_delete_shop", { p_shop_id: shopId });
  if (error) throw error;
}

// ─── Audit Log ───────────────────────────────────────────────────────────────

export async function fetchAuditLog({ page = 1, limit = 30 }: { page?: number; limit?: number }) {
  const { data, count, error } = await supabase
    .from("admin_audit_log")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * limit, page * limit - 1);

  if (error) throw error;
  return { data: data ?? [], total: count ?? 0, page, limit };
}

// ─── Recent Signups ───────────────────────────────────────────────────────────

export async function fetchRecentSignups(limit = 5) {
  const { data, error } = await supabase
    .from("shops")
    .select("id, name, plan, created_at")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw error;

  const shopIds = (data ?? []).map((s: { id: string }) => s.id);
  if (!shopIds.length) return data ?? [];

  const { data: feedbackData } = await supabase
    .from("feedback")
    .select("shop_id")
    .in("shop_id", shopIds);

  const counts: Record<string, number> = {};
  for (const row of (feedbackData ?? [])) {
    counts[row.shop_id] = (counts[row.shop_id] ?? 0) + 1;
  }

  return (data ?? []).map((s: Record<string, unknown>) => ({
    ...s,
    feedbackCount: counts[s.id as string] ?? 0,
  }));
}
