import { useParams, useLocation } from "wouter";
import { useEffect, useRef } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetSurvey, useGetSurveyAnalytics, usePublishSurvey, useArchiveSurvey } from "@workspace/api-client-react";
import { ArrowLeft, Edit3, BarChart3, Send, Archive, Eye, Clock, CheckCircle2, MapPin, Link2, Copy } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  draft: { label: "Brouillon", color: "bg-slate-100 text-slate-600 border-slate-200" },
  published: { label: "Publie", color: "bg-emerald-100 text-emerald-700 border-emerald-200" },
  archived: { label: "Archive", color: "bg-orange-100 text-orange-700 border-orange-200" },
};

const QUESTION_TYPE_LABELS: Record<string, string> = {
  single_choice: "Choix unique",
  multiple_choice: "Choix multiple",
  text: "Texte libre",
  number: "Numerique",
  scale: "Echelle",
  nps: "NPS",
  date: "Date",
  geolocation: "Geolocalisation",
  photo: "Photo",
  signature: "Signature",
  matrix: "Matrice",
  ranking: "Classement",
};

function ResponseMap({ surveyId }: { surveyId: string }) {
  const { token } = useAuth();
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);

  const { data: responsesData } = useQuery({
    queryKey: ["responses-geo", surveyId],
    enabled: !!token,
    queryFn: async () => {
      const res = await fetch(`${BASE}/api/surveys/${surveyId}/responses`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return { data: [] };
      return res.json();
    },
  });

  const responses: any[] = responsesData?.data ?? [];
  const geoResponses = responses.filter(r => r.geolocation?.lat && r.geolocation?.lng);

  useEffect(() => {
    if (!mapRef.current) return;
    if (mapInstanceRef.current) return;

    import("leaflet").then((L) => {
      if (!mapRef.current || mapInstanceRef.current) return;

      const Lm = L.default ?? L;

      delete (Lm.Icon.Default.prototype as any)._getIconUrl;
      Lm.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      const centerLat = geoResponses.length > 0
        ? geoResponses.reduce((s: number, r: any) => s + r.geolocation.lat, 0) / geoResponses.length
        : -0.8037;
      const centerLng = geoResponses.length > 0
        ? geoResponses.reduce((s: number, r: any) => s + r.geolocation.lng, 0) / geoResponses.length
        : 11.6094;

      const map = Lm.map(mapRef.current).setView([centerLat, centerLng], geoResponses.length > 0 ? 10 : 6);
      mapInstanceRef.current = map;

      Lm.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 18,
      }).addTo(map);

      const markerIcon = Lm.divIcon({
        html: `<div style="width:12px;height:12px;background:#1E3A8A;border:2px solid white;border-radius:50%;box-shadow:0 1px 4px rgba(0,0,0,0.4)"></div>`,
        className: "",
        iconSize: [12, 12],
        iconAnchor: [6, 6],
      });

      for (const r of geoResponses) {
        const date = new Date(r.submittedAt).toLocaleDateString("fr-GA", {
          day: "numeric", month: "short", year: "numeric",
        });
        Lm.marker([r.geolocation.lat, r.geolocation.lng], { icon: markerIcon })
          .addTo(map)
          .bindPopup(
            `<div style="font-size:12px;line-height:1.5">
              <strong style="font-size:13px">Reponse collectee</strong><br/>
              <span style="color:#666">Date :</span> ${date}<br/>
              ${r.geolocation.accuracy ? `<span style="color:#666">Precision :</span> ${Math.round(r.geolocation.accuracy)}m` : ""}
            </div>`
          );
      }

      if (geoResponses.length > 1) {
        const bounds = Lm.latLngBounds(geoResponses.map((r: any) => [r.geolocation.lat, r.geolocation.lng]));
        map.fitBounds(bounds, { padding: [40, 40] });
      }
    });

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [geoResponses.length]);

  return (
    <Card className="border-border/50">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <MapPin className="w-4 h-4 text-primary" />
            Distribution geographique des reponses
          </CardTitle>
          <Badge variant="secondary" className="text-xs gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-primary inline-block" />
            {geoResponses.length} localisation(s)
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
        <div
          ref={mapRef}
          className="w-full rounded-b-xl"
          style={{ height: 380 }}
        />
        {geoResponses.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center bg-muted/80 rounded-b-xl pointer-events-none">
            <div className="text-center">
              <MapPin className="w-8 h-8 text-muted-foreground mx-auto mb-2 opacity-40" />
              <p className="text-sm text-muted-foreground">Aucune reponse geolocalisee</p>
              <p className="text-xs text-muted-foreground mt-1">Les reponses avec coordonnees GPS apparaitront ici</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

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
    try { await publishSurvey({ id: id! }); refetch(); toast.success("Enquete publiee avec succes"); }
    catch { toast.error("Erreur lors de la publication"); }
  }

  async function handleArchive() {
    try { await archiveSurvey({ id: id! }); refetch(); toast.success("Enquete archivee"); }
    catch { toast.error("Erreur lors de l'archivage"); }
  }

  if (isLoading) return (
    <AppLayout>
      <div className="p-6 space-y-5 max-w-5xl mx-auto">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-4 gap-4">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24" />)}</div>
        <Skeleton className="h-64 w-full" />
      </div>
    </AppLayout>
  );

  return (
    <AppLayout>
      <div className="p-6 space-y-6 max-w-5xl mx-auto">

        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <Button variant="ghost" size="sm" onClick={() => navigate("/surveys")} className="gap-1.5 mt-0.5">
              <ArrowLeft className="w-4 h-4" />
              Retour
            </Button>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-black text-foreground">{s?.title}</h1>
                <Badge className={statusInfo.color}>{statusInfo.label}</Badge>
              </div>
              {s?.description && (
                <p className="text-sm text-muted-foreground mt-1 max-w-xl leading-relaxed">{s.description}</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <Button variant="outline" size="sm" onClick={() => navigate(`/surveys/${id}/builder`)} className="gap-1.5">
              <Edit3 className="w-3.5 h-3.5" />
              Modifier
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigate(`/survey/${id}/fill`)} className="gap-1.5">
              <Eye className="w-3.5 h-3.5" />
              Apercu
            </Button>
            {s?.status === "published" && (
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 text-primary border-primary/30 hover:bg-primary/5"
                onClick={() => {
                  const url = `${window.location.origin}${import.meta.env.BASE_URL.replace(/\/$/, "")}/survey/${id}/fill`;
                  navigator.clipboard.writeText(url).then(() => toast.success("Lien copie dans le presse-papiers !"));
                }}
                data-testid="button-copy-share-link"
              >
                <Copy className="w-3.5 h-3.5" />
                Partager
              </Button>
            )}
            {s?.status === "draft" && (
              <Button size="sm" onClick={handlePublish} disabled={publishing} className="gap-1.5">
                <Send className="w-3.5 h-3.5" />
                {publishing ? "Publication..." : "Publier"}
              </Button>
            )}
            {s?.status === "published" && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleArchive}
                disabled={archiving}
                className="gap-1.5 text-orange-600 border-orange-200 hover:bg-orange-50"
              >
                <Archive className="w-3.5 h-3.5" />
                {archiving ? "..." : "Archiver"}
              </Button>
            )}
          </div>
        </div>

        <motion.div
          initial="hidden"
          animate="visible"
          variants={{ visible: { transition: { staggerChildren: 0.07 } } }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          {[
            { label: "Questions", value: s?.questionCount ?? 0, icon: Edit3, color: "bg-primary/10 text-primary" },
            { label: "Reponses totales", value: a?.totalResponses ?? 0, icon: BarChart3, color: "bg-emerald-100 text-emerald-600" },
            { label: "Taux de completion", value: `${a?.completionRate ?? 0}%`, icon: CheckCircle2, color: "bg-amber-100 text-amber-600" },
            { label: "Duree moyenne", value: a ? `${Math.floor((a.avgDuration ?? 0) / 60)}min` : "—", icon: Clock, color: "bg-purple-100 text-purple-600" },
          ].map(card => (
            <motion.div key={card.label} variants={{ hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0 } }}>
              <Card className="border-border/50">
                <CardContent className="p-4">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-2 ${card.color}`}>
                    <card.icon className="w-4 h-4" />
                  </div>
                  <p className="text-xl font-black text-foreground">{card.value}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{card.label}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {a?.responseTrend && (
          <Card className="border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-bold">Tendance des reponses</CardTitle>
            </CardHeader>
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
                  <XAxis dataKey="date" tickFormatter={d => d.slice(5)} tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                  <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                  <Tooltip
                    contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: 12 }}
                    formatter={(v: number) => [`${v} reponses`, ""]}
                  />
                  <Area type="monotone" dataKey="count" stroke="hsl(222,65%,33%)" strokeWidth={2} fill="url(#g)" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        <div className="relative">
          <ResponseMap surveyId={id!} />
        </div>

        {s?.questions?.length > 0 && (
          <Card className="border-border/50">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-bold">
                  Structure du questionnaire
                  <span className="text-muted-foreground font-normal text-sm ml-2">({s.questions.length} questions)</span>
                </CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(`/surveys/${id}/responses`)}
                  className="gap-1.5"
                >
                  <BarChart3 className="w-3.5 h-3.5" />
                  Voir les reponses
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {s.questions.map((q: any, i: number) => (
                <div
                  key={q.id}
                  className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg border border-border/30 hover:bg-muted/50 transition-colors"
                >
                  <div className="w-6 h-6 bg-primary/10 text-primary rounded text-xs flex items-center justify-center font-bold flex-shrink-0">
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{q.title}</p>
                    <p className="text-xs text-muted-foreground">{QUESTION_TYPE_LABELS[q.type] ?? q.type}</p>
                  </div>
                  {q.required && (
                    <Badge variant="secondary" className="text-xs flex-shrink-0">Requis</Badge>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
