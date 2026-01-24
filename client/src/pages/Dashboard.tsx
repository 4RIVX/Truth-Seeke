import { useAuth } from "@/hooks/use-auth";
import { useDashboardStats } from "@/hooks/use-analysis";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { ShieldAlert, CheckCircle, Activity, ArrowRight, Clock } from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { user, isLoading: authLoading } = useAuth();
  const { data: stats, isLoading: statsLoading } = useDashboardStats();

  if (authLoading || statsLoading) return <DashboardSkeleton />;
  if (!user) {
    window.location.href = "/api/login";
    return null;
  }

  // Mock data for the chart if stats are sparse, or transform real data
  const chartData = [
    { name: 'Mon', scans: 4 },
    { name: 'Tue', scans: 7 },
    { name: 'Wed', scans: 5 },
    { name: 'Thu', scans: 12 },
    { name: 'Fri', scans: 9 },
    { name: 'Sat', scans: 15 },
    { name: 'Sun', scans: stats?.totalScans || 0 },
  ];

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 max-w-7xl mx-auto">
      
      <div className="mb-10">
        <h1 className="text-3xl md:text-4xl font-display font-bold mb-2">
          Welcome back, <span className="text-[hsl(var(--neon-blue))]">{user.firstName}</span>
        </h1>
        <p className="text-muted-foreground">Here is the overview of your verification activity.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <StatCard 
          icon={<Activity className="text-[hsl(var(--neon-blue))]" />}
          label="Total Scans"
          value={stats?.totalScans || 0}
          subtext="Lifetime analysis requests"
        />
        <StatCard 
          icon={<CheckCircle className="text-[hsl(var(--neon-green))]" />}
          label="Avg. Trust Score"
          value={`${Math.round(stats?.avgScore || 0)}%`}
          subtext="Across all verified content"
        />
        <StatCard 
          icon={<ShieldAlert className="text-[hsl(var(--neon-red))]" />}
          label="Threats Detected"
          value={stats?.fakeNewsDetected || 0}
          subtext="Flagged as Misinformation"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Chart */}
        <motion.div 
          className="lg:col-span-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="glass-panel p-6 h-full">
            <h3 className="font-display font-bold text-lg mb-6">Activity Overview</h3>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="name" stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#000', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                    itemStyle={{ color: '#fff' }}
                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  />
                  <Bar dataKey="scans" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === chartData.length - 1 ? 'hsl(var(--neon-blue))' : 'rgba(255,255,255,0.1)'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </motion.div>

        {/* Recent Activity */}
        <motion.div 
          className="lg:col-span-1"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="glass-panel p-6 h-full flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-display font-bold text-lg">Recent Scans</h3>
              <Link href="/history">
                <Button variant="link" className="text-xs text-[hsl(var(--neon-blue))] p-0 h-auto">View All</Button>
              </Link>
            </div>
            
            <div className="space-y-4 flex-1">
              {stats?.recentActivity?.slice(0, 5).map((item) => (
                <Link key={item.id} href={`/analysis/${item.id}`}>
                  <div className="p-3 rounded-lg hover:bg-white/5 transition-colors cursor-pointer border border-transparent hover:border-white/10 group">
                    <div className="flex justify-between items-start mb-1">
                      <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                        item.category === "Credible" ? "bg-[hsl(var(--neon-green))/0.2] text-[hsl(var(--neon-green))]" : 
                        "bg-[hsl(var(--neon-red))/0.2] text-[hsl(var(--neon-red))]"
                      }`}>
                        {item.score}%
                      </span>
                      <span className="text-xs text-muted-foreground flex items-center">
                        <Clock className="w-3 h-3 mr-1" />
                        {item.createdAt ? format(new Date(item.createdAt), 'MMM d') : ''}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-gray-300 line-clamp-2 group-hover:text-white transition-colors">
                      {item.content || item.sourceUrl || "Text Analysis"}
                    </p>
                  </div>
                </Link>
              ))}
              {(!stats?.recentActivity || stats.recentActivity.length === 0) && (
                <div className="text-center text-muted-foreground py-12">
                  No activity yet.
                </div>
              )}
            </div>

            <Link href="/" className="mt-6">
              <Button className="w-full bg-white/10 hover:bg-white/20 text-white border border-white/10">
                New Analysis <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </Card>
        </motion.div>

      </div>
    </div>
  );
}

function StatCard({ icon, label, value, subtext }: { icon: React.ReactNode, label: string, value: string | number, subtext: string }) {
  return (
    <Card className="glass-panel p-6 flex items-center gap-4">
      <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center shrink-0">
        {icon}
      </div>
      <div>
        <p className="text-sm text-muted-foreground font-medium">{label}</p>
        <h4 className="text-2xl font-display font-bold text-white">{value}</h4>
        <p className="text-xs text-gray-500">{subtext}</p>
      </div>
    </Card>
  );
}

function DashboardSkeleton() {
  return (
    <div className="min-h-screen pt-24 px-4 max-w-7xl mx-auto space-y-8">
      <Skeleton className="h-20 w-1/3 bg-white/5" />
      <div className="grid grid-cols-3 gap-6">
        <Skeleton className="h-32 bg-white/5" />
        <Skeleton className="h-32 bg-white/5" />
        <Skeleton className="h-32 bg-white/5" />
      </div>
      <div className="grid grid-cols-3 gap-8">
        <Skeleton className="col-span-2 h-[400px] bg-white/5" />
        <Skeleton className="h-[400px] bg-white/5" />
      </div>
    </div>
  );
}
