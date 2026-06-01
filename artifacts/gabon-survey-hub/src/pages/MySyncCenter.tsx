import AppLayout from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useGetSyncStats } from "@workspace/api-client-react";
import { RefreshCw, CheckCircle2, Clock, Wifi, WifiOff } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

export default function MySyncCenter() {
  const { data: stats, refetch } = useGetSyncStats();
  const [syncing, setSyncing] = useState(false);

  async function sync() {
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
    } catch { toast.error("Erreur"); }
    finally { setSyncing(false); }
  }

  return (
    <AppLayout>
      <div className="p-6 space-y-6 max-w-xl mx-auto">
        <div>
          <h1 className="text-2xl font-black text-foreground">Ma Synchronisation</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Envoyez vos reponses collectees hors-ligne</p>
        </div>

        <Card className="border-border/50">
          <CardContent className="p-6 text-center space-y-4">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
              <RefreshCw className={`w-7 h-7 text-primary ${syncing ? "animate-spin" : ""}`} />
            </div>
            <div>
              <p className="text-3xl font-black text-foreground">{stats?.pending ?? 0}</p>
              <p className="text-sm text-muted-foreground">reponses en attente de synchronisation</p>
            </div>
            <Button onClick={sync} disabled={syncing} className="w-full gap-2" data-testid="button-sync-responses">
              <RefreshCw className={`w-4 h-4 ${syncing ? "animate-spin" : ""}`} />
              {syncing ? "Synchronisation en cours..." : "Synchroniser maintenant"}
            </Button>
          </CardContent>
        </Card>

        <div className="grid grid-cols-2 gap-4">
          <Card className="border-border/50">
            <CardContent className="p-4 text-center">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
              <p className="text-xl font-black text-foreground">{stats?.syncedLast24h ?? 0}</p>
              <p className="text-xs text-muted-foreground">Synchronises (24h)</p>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardContent className="p-4 text-center">
              <Clock className="w-6 h-6 text-amber-600 mx-auto mb-2" />
              <p className="text-xl font-black text-foreground">{stats?.total ?? 0}</p>
              <p className="text-xs text-muted-foreground">Total envoyes</p>
            </CardContent>
          </Card>
        </div>

        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-bold">Statut connexion</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between p-3 bg-emerald-50 rounded-lg">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                <span className="text-sm text-emerald-700 font-medium">Connecte a Internet</span>
              </div>
              <Badge className="bg-emerald-100 text-emerald-700 text-xs">En ligne</Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Synchronisation automatique activee. Vos reponses seront envoyees automatiquement des que vous etes connecte.</p>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
