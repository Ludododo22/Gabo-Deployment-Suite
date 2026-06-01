import { useParams, useLocation } from "wouter";
import AppLayout from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetSurvey, useGetSurveyAnalytics, usePublishSurvey, useArchiveSurvey } from "@workspace/api-client-react";
import { ArrowLeft, Edit3, BarChart3, Send, Archive, Eye, MapPin, Clock, CheckCircle2, Globe } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { toast } from "sonner";
import { motion } from "framer-motion";

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  draft: { label: "Brouillon", color: "bg-muted text-muted-foreground" },
  published: { label: "Publie", color: "bg-emerald-100 text-emerald-700" },
  archived: { label: "Archive", color: "bg-orange-100 text-orange-700" },
};

export default function SurveyDetail() {
  const { id } = useParams();
  const [, navigate] = useLocation();
  const { data: survey, isLoading, refetch } = useGetSurvey(id!);
  const { data: analytics } = useGetSurveyAnalytics(id!);
  const { mutateAsync: publishSurvey, isPending: publishing } = usePublishSurvey();
  const { mutateAsync: archiveSurvey, isPending: archiving } = useArchiveSurvey();

  const s = survey as any;
  const a = analytics as any;
  const statusInfo = STATUS_LABELS[s?.status ?? "draft"] ?? STATUS_LABELS.draft;

  async function handlePublish() {
    try { await publishSurvey({ id: id! }); refetch(); toast.success("Enquete publiee !"); }
    catch { toast.error("Erreur"); }
  }

  async function handleArchive() {
    try { await archiveSurvey({ id: id! }); refetch(); toast.success("Enquete archivee"); }
    catch { toast.error("Erreur"); }
  }

  if (isLoading) return (
    <AppLayout><div className="p-6 space-y-4"><Skeleton className="h-10 w-64" /><Skeleton className="h-64 w-full" /></div></AppLayout>
  );

  return (
    <AppLayout>
      <div className="p-6 space-y-6 max-w-5xl mx-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => navigate("/surveys")} className="gap-1">
              <ArrowLeft className="w-4 h-4" /> Enquetes
            </Button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black text-foreground">{s?.title}</h1>
                <Badge className={statusInfo.color}>{statusInfo.label}</Badge>
              </div>
              {s?.description && <p className="text-xs text-muted-foreground mt-0.5">{s.description}</p>}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => navigate(`/surveys/${id}/builder`)} className="gap-1.5">
              <Edit3 className="w-3.5 h-3.5" /> Modifier
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigate(`/survey/${id}/fill`)} className="gap-1.5">
              <Eye className="w-3.5 h-3.5" /> Apercu
            </Button>
            {s?.status === "draft" && (
              <Button size="sm" onClick={handlePublish} disabled={publishing} className="gap-1.5">
                <Send className="w-3.5 h-3.5" />
                {publishing ? "..." : "Publier"}
              </Button>
            )}
            {s?.status === "published" && (
              <Button variant="outline" size="sm" onClick={handleArchive} disabled={archiving} className="gap-1.5 text-orange-600 border-orange-200 hover:bg-orange-50">
                <Archive className="w-3.5 h-3.5" />
                {archiving ? "..." : "Archiver"}
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Questions", value: s?.questionCount ?? 0, icon: Edit3, color: "bg-primary/10 text-primary" },
            { label: "Reponses", value: a?.totalResponses ?? 0, icon: BarChart3, color: "bg-emerald-50 text-emerald-600" },
            { label: "Taux de completion", value: `${a?.completionRate ?? 0}%`, icon: CheckCircle2, color: "bg-amber-50 text-amber-600" },
            { label: "Duree moy.", value: a ? `${Math.floor((a.avgDuration ?? 0) / 60)}min` : "—", icon: Clock, color: "bg-purple-50 text-purple-600" },
          ].map(card => (
            <Card key={card.label} className="border-border/50">
              <CardContent className="p-4">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-2 ${card.color}`}>
                  <card.icon className="w-4 h-4" />
                </div>
                <p className="text-xl font-black text-foreground">{card.value}</p>
                <p className="text-xs text-muted-foreground">{card.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {a?.responseTrend && (
          <Card className="border-border/50">
            <CardHeader className="pb-2"><CardTitle className="text-base font-bold">Tendance des reponses</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={a.responseTrend}>
                  <defs>
                    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(222,65%,33%)" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="hsl(222,65%,33%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" tickFormatter={d => d.slice(5)} tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: 12 }} />
                  <Area type="monotone" dataKey="count" stroke="hsl(222,65%,33%)" strokeWidth={2} fill="url(#g)" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {s?.questions?.length > 0 && (
          <Card className="border-border/50">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-bold">Questions ({s.questions.length})</CardTitle>
                <Button variant="outline" size="sm" onClick={() => navigate(`/surveys/${id}/responses`)} className="gap-1.5">
                  <BarChart3 className="w-3.5 h-3.5" /> Voir les reponses
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {s.questions.map((q: any, i: number) => (
                <div key={q.id} className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                  <div className="w-6 h-6 bg-primary/10 text-primary rounded text-xs flex items-center justify-center font-bold flex-shrink-0">{i + 1}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{q.title}</p>
                    <p className="text-xs text-muted-foreground">{q.type}</p>
                  </div>
                  {q.required && <Badge variant="secondary" className="text-xs">Requis</Badge>}
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
