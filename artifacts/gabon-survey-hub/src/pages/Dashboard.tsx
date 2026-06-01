import { useAuth } from "@/contexts/AuthContext";
import AppLayout from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetDashboardStats, useGetActivityFeed, useGetResponseTrend, useGetTopSurveys } from "@workspace/api-client-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts";
import { FileText, Users, BarChart3, RefreshCw, TrendingUp, ArrowRight, Clock, CheckCircle2, AlertCircle } from "lucide-react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  survey_published: CheckCircle2,
  response_submitted: BarChart3,
  sync_completed: RefreshCw,
  user_invited: Users,
};

const ACTIVITY_COLOR: Record<string, string> = {
  survey_published: "text-primary bg-primary/10",
  response_submitted: "text-emerald-600 bg-emerald-50",
  sync_completed: "text-amber-600 bg-amber-50",
  user_invited: "text-purple-600 bg-purple-50",
};

function StatCard({ label, value, icon: Icon, delta, color }: { label: string; value: number | string; icon: React.ComponentType<{ className?: string }>; delta?: string; color: string }) {
  return (
    <Card className="border-border/50 hover:shadow-md transition-all duration-200">
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", color)}>
            <Icon className="w-5 h-5" />
          </div>
          {delta && <Badge variant="secondary" className="text-xs text-emerald-600 bg-emerald-50">{delta}</Badge>}
        </div>
        <p className="text-2xl font-black text-foreground">{value ?? "—"}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
      </CardContent>
    </Card>
  );
}

function timeAgo(date: string) {
  const diff = Date.now() - new Date(date).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "a l'instant";
  if (m < 60) return `il y a ${m}min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `il y a ${h}h`;
  return `il y a ${Math.floor(h / 24)}j`;
}

export default function Dashboard() {
  const { user } = useAuth();
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: activities } = useGetActivityFeed({ limit: 8 });
  const { data: trend } = useGetResponseTrend({ days: 7 });
  const { data: topSurveys } = useGetTopSurveys();

  const statCards = [
    { label: "Enquetes totales", value: stats?.totalSurveys ?? 0, icon: FileText, color: "bg-primary/10 text-primary", delta: "+2 ce mois" },
    { label: "Reponses collectees", value: stats?.totalResponses ?? 0, icon: BarChart3, color: "bg-emerald-50 text-emerald-600", delta: `+${stats?.responsesToday ?? 0} aujourd'hui` },
    { label: "Membres de l'equipe", value: stats?.totalUsers ?? 0, icon: Users, color: "bg-purple-50 text-purple-600" },
    { label: "Taux de completion", value: `${stats?.completionRate ?? 0}%`, icon: TrendingUp, color: "bg-amber-50 text-amber-600" },
  ];

  return (
    <AppLayout>
      <div className="p-6 space-y-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <motion.h1 initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="text-2xl font-black text-foreground">
              Bonjour, {user?.fullName?.split(" ")[0]} 
            </motion.h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {new Date().toLocaleDateString("fr-GA", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
            </p>
          </div>
          <Link href="/surveys">
            <Button className="gap-2" data-testid="button-new-survey">
              <FileText className="w-4 h-4" />
              Nouvelle enquete
            </Button>
          </Link>
        </div>

        {statsLoading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
          </div>
        ) : (
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{ visible: { transition: { staggerChildren: 0.08 } } }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-4"
          >
            {statCards.map(card => (
              <motion.div key={card.label} variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
                <StatCard {...card} />
              </motion.div>
            ))}
          </motion.div>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-bold">Reponses — 7 derniers jours</CardTitle>
            </CardHeader>
            <CardContent>
              {trend ? (
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={trend}>
                    <defs>
                      <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(222,65%,33%)" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="hsl(222,65%,33%)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="date" tickFormatter={d => d.slice(5)} tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                    <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                    <Tooltip
                      contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: 12 }}
                      formatter={(v: number) => [`${v} reponses`, ""]}
                    />
                    <Area type="monotone" dataKey="count" stroke="hsl(222,65%,33%)" strokeWidth={2} fill="url(#trendGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <Skeleton className="h-52 w-full" />
              )}
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-bold">Activite recente</CardTitle>
                <Badge variant="secondary" className="text-xs">{activities?.length ?? 0}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {activities?.length ? activities.map((a: any) => {
                const Icon = ICON_MAP[a.type] ?? AlertCircle;
                return (
                  <div key={a.id} className="flex items-start gap-2.5">
                    <div className={cn("w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5", ACTIVITY_COLOR[a.type] ?? "bg-muted text-muted-foreground")}>
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-foreground leading-tight truncate">{a.message}</p>
                      <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {timeAgo(a.createdAt)}
                      </p>
                    </div>
                  </div>
                );
              }) : (
                <p className="text-xs text-muted-foreground text-center py-6">Aucune activite recente</p>
              )}
            </CardContent>
          </Card>
        </div>

        {topSurveys && topSurveys.length > 0 && (
          <Card className="border-border/50">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-bold">Enquetes les plus actives</CardTitle>
                <Link href="/surveys">
                  <Button variant="ghost" size="sm" className="text-xs gap-1">Voir tout <ArrowRight className="w-3.5 h-3.5" /></Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {topSurveys.map((s: any, i: number) => (
                  <Link key={s.id} href={`/surveys/${s.id}`}>
                    <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer group">
                      <div className="w-7 h-7 bg-primary/10 text-primary rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0">{i + 1}</div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{s.title}</p>
                        <p className="text-xs text-muted-foreground">{s.responseCount} reponses · {s.completionRate}% completion</p>
                      </div>
                      <Badge variant={s.status === "published" ? "default" : "secondary"} className="text-xs flex-shrink-0">
                        {s.status === "published" ? "Publie" : "Brouillon"}
                      </Badge>
                      <ArrowRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
