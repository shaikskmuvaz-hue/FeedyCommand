import { useEffect, useState, useRef } from "react";
import { useLocation } from "wouter";
import { Search, Store, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PlanBadge } from "@/components/PlanBadge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { fetchShops } from "@/lib/api";
import { formatDate } from "@/lib/formatters";

const LIMIT = 20;

export default function ShopsPage() {
  const [, setLocation] = useLocation();
  const [shops, setShops] = useState<Record<string, unknown>[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [plan, setPlan] = useState("all");
  const [loading, setLoading] = useState(true);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function load(pg: number, q: string, p: string) {
    setLoading(true);
    fetchShops({ page: pg, limit: LIMIT, search: q, plan: p })
      .then(({ data, total: t }) => { setShops(data as Record<string, unknown>[]); setTotal(t); })
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(page, search, plan); }, [page, plan]);

  function handleSearchChange(val: string) {
    setSearch(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => { setPage(1); load(1, val, plan); }, 400);
  }

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <AppShell title="Shops" subtitle={`${total} shops registered`}>
      <div className="space-y-4">
        {/* Filters */}
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
            <Input
              placeholder="Search by name or address…"
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pl-9 rounded-lg"
              data-testid="input-search"
            />
          </div>
          <Select value={plan} onValueChange={(v) => { setPlan(v); setPage(1); }}>
            <SelectTrigger className="w-36 rounded-lg" data-testid="select-plan">
              <SelectValue placeholder="Plan" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All plans</SelectItem>
              <SelectItem value="free">Free</SelectItem>
              <SelectItem value="starter">Starter</SelectItem>
              <SelectItem value="pro">Pro</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* List */}
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <Loader2 className="h-7 w-7 animate-spin text-[#E05A30]" />
          </div>
        ) : shops.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 gap-3">
            <Store className="h-10 w-10 text-stone-300" />
            <p className="text-stone-500">{search ? "No shops match your search" : "No shops registered yet"}</p>
          </div>
        ) : (
          <div className="space-y-2">
            {shops.map((shop) => (
              <button
                key={shop.id as string}
                onClick={() => setLocation(`/shops/${shop.id}`)}
                className="w-full bg-white rounded-xl border border-stone-200 px-5 py-4 flex items-center gap-4 hover:border-stone-300 hover:shadow-sm transition-all text-left"
                data-testid={`card-shop-${shop.id}`}
              >
                {shop.image_url ? (
                  <img src={shop.image_url as string} alt={shop.name as string} className="w-12 h-12 rounded-xl object-cover flex-shrink-0" />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-stone-100 flex items-center justify-center flex-shrink-0">
                    <Store className="h-5 w-5 text-stone-400" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-stone-900 truncate">{shop.name as string}</p>
                    <PlanBadge plan={shop.plan as string} />
                  </div>
                  <p className="text-sm text-stone-400 mt-0.5">
                    Joined {formatDate(shop.created_at as string)}
                    {shop.address ? ` · ${shop.address as string}` : ""}
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-medium text-stone-700">{shop.feedbackCount as number} feedback</p>
                  <p className="text-xs text-stone-400 mt-0.5">{shop.itemCount as number} items</p>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 pt-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="rounded-lg">
              <ChevronLeft className="h-4 w-4 mr-1" /> Prev
            </Button>
            <span className="text-sm text-stone-500">Page {page} of {totalPages}</span>
            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} className="rounded-lg">
              Next <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        )}
      </div>
    </AppShell>
  );
}
