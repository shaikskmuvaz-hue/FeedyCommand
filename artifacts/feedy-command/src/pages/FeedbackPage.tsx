import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { MessageSquare, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { fetchAllFeedback } from "@/lib/api";
import { formatRelative } from "@/lib/formatters";

const LIMIT = 30;

export default function FeedbackPage() {
  const [, setLocation] = useLocation();
  const [feedback, setFeedback] = useState<Record<string, unknown>[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchAllFeedback({ page, limit: LIMIT })
      .then(({ data, total: t }) => {
        setFeedback(data as Record<string, unknown>[]);
        setTotal(t);
      })
      .finally(() => setLoading(false));
  }, [page]);

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <AppShell title="Feedback" subtitle={`${total} total entries`}>
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-[#E05A30]" />
        </div>
      ) : feedback.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-48 gap-3">
          <MessageSquare className="h-10 w-10 text-stone-300" />
          <p className="text-stone-500">No feedback yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="space-y-2">
            {feedback.map((fb) => {
              const shop = fb.shops as Record<string, string> | null;
              const item = fb.items as Record<string, string> | null;
              return (
                <Card key={fb.id as string} className="bg-white rounded-xl border-stone-200 shadow-sm" data-testid={`card-feedback-${fb.id}`}>
                  <CardContent className="px-5 py-3.5 flex items-start gap-4">
                    <span className="mt-0.5 px-2.5 py-1 rounded-full bg-[#E05A30]/10 text-[#E05A30] text-xs font-medium flex-shrink-0">
                      {fb.selected_option as string}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {shop && (
                          <button
                            onClick={() => setLocation(`/shops/${shop.id}`)}
                            className="text-sm font-semibold text-[#E05A30] hover:underline"
                          >
                            {shop.name}
                          </button>
                        )}
                        {item && <span className="text-xs text-stone-400">· {item.name}</span>}
                      </div>
                      {fb.comment && (
                        <p className="text-sm text-stone-600 mt-1">{fb.comment as string}</p>
                      )}
                    </div>
                    <span className="text-xs text-stone-400 flex-shrink-0 mt-0.5">
                      {formatRelative(fb.created_at as string)}
                    </span>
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
