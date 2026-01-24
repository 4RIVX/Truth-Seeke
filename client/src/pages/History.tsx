import { useAuth } from "@/hooks/use-auth";
import { useAnalysisHistory } from "@/hooks/use-analysis";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { format } from "date-fns";
import { ExternalLink, Search, FileText } from "lucide-react";
import { motion } from "framer-motion";

export default function History() {
  const { user, isLoading: authLoading } = useAuth();
  const { data: history, isLoading: historyLoading } = useAnalysisHistory();

  if (authLoading || historyLoading) return <HistorySkeleton />;
  if (!user) {
    window.location.href = "/api/login";
    return null;
  }

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 max-w-5xl mx-auto">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold mb-2">Analysis History</h1>
          <p className="text-muted-foreground">Review your past verifications and reports.</p>
        </div>
        <Link href="/">
          <Button className="bg-[hsl(var(--neon-blue))] text-black hover:bg-[hsl(var(--neon-blue))/90]">
            New Scan
          </Button>
        </Link>
      </div>

      <div className="space-y-4">
        {history?.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <Link href={`/analysis/${item.id}`}>
              <Card className="glass-panel p-6 hover:bg-white/5 transition-all cursor-pointer group border-l-4" style={{ 
                borderLeftColor: item.category === "Credible" ? "hsl(var(--neon-green))" : 
                               item.category === "Misinformation" ? "hsl(var(--neon-red))" : 
                               "hsl(var(--neon-blue))"
              }}>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`text-xs font-bold px-2 py-0.5 rounded border ${
                        item.category === "Credible" ? "border-[hsl(var(--neon-green))] text-[hsl(var(--neon-green))]" : 
                        item.category === "Misinformation" ? "border-[hsl(var(--neon-red))] text-[hsl(var(--neon-red))]" : 
                        "border-[hsl(var(--neon-blue))] text-[hsl(var(--neon-blue))]"
                      }`}>
                        {item.category.toUpperCase()}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {item.createdAt && format(new Date(item.createdAt), "PPP 'at' p")}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-white font-medium">
                      {item.sourceUrl ? <Search className="w-4 h-4 shrink-0 text-muted-foreground" /> : <FileText className="w-4 h-4 shrink-0 text-muted-foreground" />}
                      <span className="truncate group-hover:text-[hsl(var(--neon-blue))] transition-colors">
                        {item.sourceUrl || item.content?.substring(0, 80) + "..." || "No Content"}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-6 shrink-0">
                    <div className="text-right">
                      <div className="text-xs text-muted-foreground uppercase tracking-widest">Score</div>
                      <div className="text-2xl font-display font-bold">{item.score}</div>
                    </div>
                    <ExternalLink className="w-5 h-5 text-muted-foreground group-hover:text-white transition-colors" />
                  </div>
                </div>
              </Card>
            </Link>
          </motion.div>
        ))}

        {history?.length === 0 && (
          <div className="text-center py-20 bg-white/5 rounded-2xl border border-dashed border-white/10">
            <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-xl font-bold mb-2">No history found</h3>
            <p className="text-muted-foreground mb-6">You haven't performed any analyses yet.</p>
            <Link href="/">
              <Button variant="outline">Start your first scan</Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

function HistorySkeleton() {
  return (
    <div className="min-h-screen pt-24 px-4 max-w-5xl mx-auto space-y-4">
      <Skeleton className="h-12 w-1/3 bg-white/5 mb-8" />
      {[1, 2, 3, 4, 5].map(i => (
        <Skeleton key={i} className="h-24 w-full bg-white/5 rounded-xl" />
      ))}
    </div>
  );
}
