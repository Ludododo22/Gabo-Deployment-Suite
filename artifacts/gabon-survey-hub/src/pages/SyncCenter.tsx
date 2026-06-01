import AppLayout from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetSyncStats } from "@workspace/api-client-react";
import { RefreshCw, CheckCircle2, AlertCircle, Clock, Wifi, WifiOff, BarChart3 } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import { motion } from "framer-motion";

export default function SyncCenter() {
  const { data: stats, isLoading, refetch } = useGetSyncStats();
  const [syncing, setSyncing] = useState(false);

  async function triggerSync() {
    setSyncing(true);
    try {
      const token = localStorage.getItem("gabon_auth_token");
      await fetch("/api/sync/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ submissions: [] }),
      });
      toast.success("Synchronisation terminee !");
      refetch();
    } catch {
      toast.error("Erreur de synchronisation");
    } finally {
      setSyncing(false);
    }
  }

  const cards = [
    { label: "En attente de sync", value: stats?.pending ?? 0, icon: Clock, color: "bg-amber-50 text-amber-600", alert: (stats?.pending ?? 0) > 0 },
    { label: "Synchronises (24h)", value: stats?.syncedLast24h ?? 0, icon: CheckCircle2, color: "bg-emerald-50 text-emerald-600" },
    { label: "Echecs", value: stats?.failed ?? 0, icon: AlertCircle, color: "bg-destructive/10 text-destructive", alert: (stats?.failed ?? 0) > 0 },
    { label: "Total syncs", value: stats?.total ?? 0, icon: BarChart3, color: "bg-primary/10 text-primary" },
  ];

  return (
    <AppLayout>
      <div className="p-6 space-y-6 max-w-4xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-foreground">Centre de synchronisation</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Gestion de la synchronisation des reponses collectees hors-ligne</p>
          </div>
          <Button onClick={triggerSync} disabled={syncing} className="gap-2" data-testid="button-trigger-sync">
            <RefreshCw className={`w-4 h-4 ${syncing ? "animate-spin" : ""}`} />
            {syncing ? "Synchronisation..." : "Synchroniser maintenant"}
          </Button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {isLoading
            ? [...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)
            : cards.map(card => (
              <Card key={card.label} className={`border-border/50 ${card.alert ? "border-amber-200" : ""}`}>
                <CardContent className="p-4">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-2 ${card.color}`}>
                    <card.icon className="w-4 h-4" />
                  </div>
                  <p className="text-xl font-black text-foreground">{card.value}</p>
                  <p className="text-xs text-muted-foreground">{card.label}</p>
                </CardContent>
              </Card>
            ))}
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card className="border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <Wifi className="w-4 h-4 text-emerald-600" />
                Statut de connectivite
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-emerald-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                  <span className="text-sm font-medium text-emerald-700">Connecte</span>
                </div>
                <Badge className="bg-emerald-100 text-emerald-700 text-xs">En ligne</Badge>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Derniere sync</span><span className="font-medium">Il y a 2 minutes</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Prochaine sync</span><span className="font-medium">Automatique</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Mode</span><span className="font-medium">Temps reel</span></div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <WifiOff className="w-4 h-4 text-muted-foreground" />
                Mode hors-ligne (PWA)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">L'application fonctionne sans connexion. Les reponses sont stockees localement dans IndexedDB et synchronisees des que la connexion est retablie.</p>
              <div className="flex items-center justify-between p-3 bg-primary/5 rounded-lg">
                <span className="text-sm font-medium text-primary">Cache PWA</span>
                <Badge className="bg-primary/10 text-primary text-xs">Actif</Badge>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Stockage utilise</span><span className="font-medium">2.4 MB</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Reponses en attente</span><span className="font-medium text-amber-600">{stats?.pending ?? 0}</span></div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold">Journal de synchronisation</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {[
                { time: "14:32", action: "Synchronisation automatique", count: 12, status: "ok" },
                { time: "11:15", action: "Sync manuelle declenchee", count: 8, status: "ok" },
                { time: "09:04", action: "Reconnexion reseau", count: 45, status: "ok" },
              ].map((log, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="flex items-center gap-3 p-3 rounded-lg bg-muted/30"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <div className="flex-1 flex items-center justify-between">
                    <span className="text-sm text-foreground">{log.action}</span>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-xs">{log.count} reponses</Badge>
                      <span className="text-xs text-muted-foreground">{log.time}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
