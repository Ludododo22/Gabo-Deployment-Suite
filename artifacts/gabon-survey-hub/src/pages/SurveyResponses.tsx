import { useParams, useLocation } from "wouter";
import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useGetSurvey, useListResponses } from "@workspace/api-client-react";
import { ArrowLeft, Download, MapPin, Clock, CheckCircle2, BarChart3, Eye } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

function formatAnswer(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function ResponseDetailModal({ response, survey, open, onClose }: {
  response: any; survey: any; open: boolean; onClose: () => void;
}) {
  const questions: any[] = survey?.questions ?? [];
  const answers = (response?.answers ?? {}) as Record<string, unknown>;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-base font-bold">
            Detail reponse #{response?.id?.slice(0, 8)}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-3 mt-2">
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-2.5 bg-muted/40 rounded-lg">
              <p className="text-muted-foreground mb-0.5">Date</p>
              <p className="font-medium">{response?.submittedAt ? formatDate(response.submittedAt) : "—"}</p>
            </div>
            <div className="p-2.5 bg-muted/40 rounded-lg">
              <p className="text-muted-foreground mb-0.5">Duree</p>
              <p className="font-medium">{response?.duration ? `${Math.floor(response.duration / 60)}min ${response.duration % 60}s` : "—"}</p>
            </div>
            {response?.geolocation && (
              <div className="p-2.5 bg-muted/40 rounded-lg col-span-2">
                <p className="text-muted-foreground mb-0.5">Localisation GPS</p>
                <p className="font-medium">{(response.geolocation as any).lat?.toFixed(5)}, {(response.geolocation as any).lng?.toFixed(5)}</p>
              </div>
            )}
          </div>
          <div className="border-t pt-3 space-y-3">
            {questions.map((q, i) => (
              <div key={q.id} className="p-3 bg-muted/30 rounded-lg">
                <p className="text-xs font-semibold text-muted-foreground mb-1">Q{i + 1}. {q.title}</p>
                <p className="text-sm font-medium text-foreground">
                  {formatAnswer(answers[q.id])}
                </p>
              </div>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function SurveyResponses() {
  const { id } = useParams();
  const [, navigate] = useLocation();
  const { token } = useAuth();
  const { data: survey } = useGetSurvey(id!);
  const { data: responsesData, isLoading } = useListResponses(id!);
  const [selectedResponse, setSelectedResponse] = useState<any>(null);

  const responses = (responsesData as any)?.data ?? [];
  const s = survey as any;
  const questions: any[] = s?.questions ?? [];

  async function handleExport() {
    try {
      const res = await fetch(`${BASE}/api/surveys/${id}/responses/export`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      const blob = await res.blob();
      const filename = res.headers.get("Content-Disposition")?.match(/filename="(.+)"/)?.[1] ?? "reponses.csv";
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      alert("Erreur lors de l'export CSV");
    }
  }

  function getQuestionStats(q: any) {
    const vals = responses.map((r: any) => (r.answers as any)?.[q.id]).filter((v: any) => v !== undefined && v !== null && v !== "");
    if (q.type === "nps" || q.type === "scale") {
      const nums = vals.filter((v: any) => typeof v === "number");
      const avg = nums.length ? (nums.reduce((a: number, b: number) => a + b, 0) / nums.length).toFixed(1) : "—";
      return { type: "numeric", avg, count: vals.length };
    }
    if (q.type === "single_choice" || q.type === "multiple_choice") {
      const counts: Record<string, number> = {};
      for (const v of vals) {
        const opts = Array.isArray(v) ? v : [v];
        for (const o of opts) counts[o] = (counts[o] ?? 0) + 1;
      }
      return { type: "choices", counts, total: vals.length };
    }
    return { type: "text", count: vals.length };
  }

  return (
    <AppLayout>
      <div className="p-6 space-y-6 max-w-5xl mx-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => navigate(`/surveys/${id}`)} className="gap-1">
              <ArrowLeft className="w-4 h-4" /> Retour
            </Button>
            <div>
              <h1 className="text-xl font-black text-foreground">Reponses — {s?.title}</h1>
              <p className="text-xs text-muted-foreground mt-0.5">{(responsesData as any)?.total ?? 0} reponses collectees</p>
            </div>
          </div>
          <Button variant="outline" size="sm" className="gap-1.5" onClick={handleExport} data-testid="button-export-responses">
            <Download className="w-4 h-4" /> Exporter CSV
          </Button>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Total reponses", value: (responsesData as any)?.total ?? 0, icon: BarChart3 },
            { label: "Avec geolocalisation", value: responses.filter((r: any) => r.geolocation).length, icon: MapPin },
            { label: "Aujourd'hui", value: responses.filter((r: any) => new Date(r.submittedAt).toDateString() === new Date().toDateString()).length, icon: Clock },
          ].map(card => (
            <Card key={card.label} className="border-border/50">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <card.icon className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-xl font-black text-foreground">{card.value}</p>
                  <p className="text-xs text-muted-foreground">{card.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {questions.length > 0 && responses.length > 0 && (
          <Card className="border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold">Analyse par question</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {questions.filter(q => ["nps", "scale", "single_choice", "multiple_choice"].includes(q.type)).map((q, i) => {
                const stats = getQuestionStats(q);
                return (
                  <div key={q.id} className="p-3 bg-muted/30 rounded-lg space-y-2">
                    <p className="text-sm font-semibold text-foreground">Q{i + 1}. {q.title}</p>
                    {stats.type === "numeric" && (
                      <div className="flex items-center gap-3">
                        <span className="text-2xl font-black text-primary">{stats.avg}</span>
                        <span className="text-xs text-muted-foreground">/ {q.type === "nps" ? "10" : "5"} · {stats.count} reponses</span>
                      </div>
                    )}
                    {stats.type === "choices" && (
                      <div className="space-y-1.5">
                        {Object.entries(stats.counts ?? {}).sort(([, a], [, b]) => (b as number) - (a as number)).map(([opt, cnt]) => {
                          const pct = stats.total ? Math.round(((cnt as number) / (stats.total as number)) * 100) : 0;
                          return (
                            <div key={opt} className="flex items-center gap-2 text-xs">
                              <div className="w-32 shrink-0 truncate text-muted-foreground">{opt}</div>
                              <div className="flex-1 bg-muted rounded-full h-2">
                                <div className="bg-primary rounded-full h-2 transition-all" style={{ width: `${pct}%` }} />
                              </div>
                              <span className="w-10 text-right font-medium">{pct}%</span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>
        )}

        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-bold">Liste des reponses</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-2">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-14 rounded-lg" />)}</div>
            ) : responses.length === 0 ? (
              <div className="text-center py-12">
                <BarChart3 className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-30" />
                <p className="text-sm text-muted-foreground">Aucune reponse pour le moment</p>
              </div>
            ) : (
              <div className="space-y-2">
                {responses.map((r: any, i: number) => (
                  <motion.div
                    key={r.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="flex items-center gap-4 p-3 bg-muted/30 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer group"
                    onClick={() => setSelectedResponse(r)}
                  >
                    <div className="w-8 h-8 bg-emerald-50 text-emerald-600 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0">
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground">Reponse #{r.id?.slice(0, 8)}</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-2">
                        <Clock className="w-3 h-3" />
                        {formatDate(r.submittedAt)}
                        {r.duration && <span>· {Math.floor(r.duration / 60)}min {r.duration % 60}s</span>}
                      </p>
                    </div>
                    {r.geolocation && (
                      <Badge variant="secondary" className="text-xs gap-1"><MapPin className="w-3 h-3" /> Geo</Badge>
                    )}
                    <Badge className="text-xs bg-emerald-100 text-emerald-700">
                      <CheckCircle2 className="w-3 h-3 mr-1" /> Complete
                    </Badge>
                    <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity gap-1 h-7 px-2">
                      <Eye className="w-3.5 h-3.5" /> Voir
                    </Button>
                  </motion.div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <ResponseDetailModal
          response={selectedResponse}
          survey={s}
          open={!!selectedResponse}
          onClose={() => setSelectedResponse(null)}
        />
      </div>
    </AppLayout>
  );
}
