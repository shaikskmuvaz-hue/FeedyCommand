import { useEffect, useState } from "react";
import { Shield, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { fetchAuditLog } from "@/lib/api";
import { formatDateTime } from "@/lib/formatters";

const LIMIT = 30;

const ACTION_STYLES: Record<string, string> = {
  update_plan: "bg-blue-50 text-blue-700 border-blue-200",
  delete_shop: "bg-red-50 text-red-700 border-red-200",
};

export default function AuditLogPage() {
  const [entries, setEntries] = useState<Record<string, unknown>[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchAuditLog({ page, limit: LIMIT })
      .then(({ data, total: t }) => { setEntries(data as Record<string, unknown>[]); setTotal(t); })
      .finally(() => setLoading(false));
  }, [page]);

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <AppShell title="Audit Log" subtitle="Admin action history">
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-[#E05A30]" />
        </div>
      ) : entries.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-48 gap-3">
          <Shield className="h-10 w-10 text-stone-300" />
          <p className="text-stone-500">No admin actions recorded yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="space-y-2">
            {entries.map((entry) => {
              const action = entry.action as string;
              const badgeClass = ACTION_STYLES[action] ?? "bg-stone-100 text-stone-700 border-stone-200";
              const details = entry.details as Record<string, unknown>;
              return (
                <Card key={entry.id as string} className="bg-white rounded-xl border-stone-200 shadow-sm" data-testid={`audit-entry-${entry.id}`}>
                  <CardContent className="px-5 py-3.5">
                    <div className="flex items-start gap-3">
                      <Shield className="h-4 w-4 text-stone-400 mt-0.5 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge className={`rounded-full border text-xs font-medium px-2 py-0.5 ${badgeClass}`}>
                            {action}
                          </Badge>
                          <span className="text-xs text-stone-500">on {entry.target_table as string}</span>
                        </div>
                        <div className="flex items-center gap-3 mt-1.5 text-xs text-stone-400">
                          <span>Admin: <span className="font-mono">{(entry.admin_user_id as string)?.slice(0, 8)}…</span></span>
                          {entry.target_id && (
                            <span>Target: <span className="font-mono">{(entry.target_id as string)?.slice(0, 8)}…</span></span>
                          )}
                        </div>
                        {details && Object.keys(details).length > 0 && (
                          <pre className="mt-2 p-2 bg-stone-50 rounded text-xs text-stone-600 font-mono overflow-x-auto">
                            {JSON.stringify(details, null, 2)}
                          </pre>
                        )}
                      </div>
                      <span className="text-xs text-stone-400 flex-shrink-0">{formatDateTime(entry.created_at as string)}</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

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
      )}
    </AppShell>
  );
}
