import { useParams, useLocation } from "wouter";
import AppLayout from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetSurvey, useListResponses } from "@workspace/api-client-react";
import { ArrowLeft, Download, MapPin, Clock, CheckCircle2, BarChart3 } from "lucide-react";
import { motion } from "framer-motion";

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export default function SurveyResponses() {
  const { id } = useParams();
  const [, navigate] = useLocation();
  const { data: survey } = useGetSurvey(id!);
  const { data: responsesData, isLoading } = useListResponses(id!);

  const responses = (responsesData as any)?.data ?? [];
  const s = survey as any;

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
          <Button variant="outline" size="sm" className="gap-1.5" data-testid="button-export-responses">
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
                    className="flex items-center gap-4 p-3 bg-muted/30 rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="w-8 h-8 bg-emerald-50 text-emerald-600 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0">
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground">
                        Reponse #{r.id?.slice(0, 8)}
                      </p>
                      <p className="text-xs text-muted-foreground flex items-center gap-2">
                        <Clock className="w-3 h-3" />
                        {formatDate(r.submittedAt)}
                        {r.duration && <span>· {Math.floor(r.duration / 60)}min {r.duration % 60}s</span>}
                      </p>
                    </div>
                    {r.geolocation && (
                      <Badge variant="secondary" className="text-xs gap-1">
                        <MapPin className="w-3 h-3" /> Geo
                      </Badge>
                    )}
                    <Badge className="text-xs bg-emerald-100 text-emerald-700">
                      <CheckCircle2 className="w-3 h-3 mr-1" /> Complete
                    </Badge>
                  </motion.div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
