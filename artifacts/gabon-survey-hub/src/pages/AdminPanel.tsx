import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { Building2, Users, FileText, BarChart3, Search, Shield, CheckCircle2, XCircle, ChevronDown, RefreshCw, Settings2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

const TIER_COLOR: Record<string, string> = {
  trial: "bg-slate-100 text-slate-600",
  pro: "bg-blue-100 text-blue-700",
  business: "bg-purple-100 text-purple-700",
  enterprise: "bg-amber-100 text-amber-700",
};

const ROLE_COLOR: Record<string, string> = {
  SUPER_ADMIN: "bg-red-100 text-red-700",
  OWNER: "bg-primary/10 text-primary",
  ADMIN_AGENCE: "bg-purple-100 text-purple-700",
  CHEF_EQUIPE: "bg-amber-100 text-amber-700",
  ENQUETEUR: "bg-emerald-100 text-emerald-700",
};

const ROLE_LABEL: Record<string, string> = {
  SUPER_ADMIN: "Super Admin",
  OWNER: "Proprietaire",
  ADMIN_AGENCE: "Admin Agence",
  CHEF_EQUIPE: "Chef d'equipe",
  ENQUETEUR: "Enqueteur",
};

const TIER_LABEL: Record<string, string> = {
  trial: "Essai",
  pro: "Pro",
  business: "Business",
  enterprise: "Enterprise",
};

function useAdminFetch(path: string, token: string | null) {
  return useQuery({
    queryKey: ["admin", path],
    enabled: !!token,
    queryFn: async () => {
      const res = await fetch(`${BASE}/api${path}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Fetch failed");
      return res.json();
    },
  });
}

function StatCard({ label, value, icon: Icon, color }: { label: string; value: number | string; icon: React.ComponentType<{ className?: string }>; color: string }) {
  return (
    <Card className="border-border/50">
      <CardContent className="p-5">
        <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center mb-3", color)}>
          <Icon className="w-5 h-5" />
        </div>
        <p className="text-2xl font-black text-foreground">{value}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
      </CardContent>
    </Card>
  );
}

export default function AdminPanel() {
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const [userSearch, setUserSearch] = useState("");
  const [orgSearch, setOrgSearch] = useState("");
  const [editOrg, setEditOrg] = useState<any | null>(null);
  const [editTier, setEditTier] = useState("");

  const { data: stats, isLoading: statsLoading } = useAdminFetch("/admin/stats", token);
  const { data: users, isLoading: usersLoading } = useAdminFetch("/admin/users", token);
  const { data: orgs, isLoading: orgsLoading } = useAdminFetch("/admin/organizations", token);

  const patchUser = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const res = await fetch(`${BASE}/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Update failed");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin"] });
      toast.success("Utilisateur mis a jour");
    },
    onError: () => toast.error("Erreur lors de la mise a jour"),
  });

  const patchOrg = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const res = await fetch(`${BASE}/api/admin/organizations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Update failed");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin"] });
      toast.success("Organisation mise a jour");
      setEditOrg(null);
    },
    onError: () => toast.error("Erreur lors de la mise a jour"),
  });

  const filteredUsers = (users ?? []).filter((u: any) =>
    u.fullName?.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email?.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.organizationName?.toLowerCase().includes(userSearch.toLowerCase())
  );

  const filteredOrgs = (orgs ?? []).filter((o: any) =>
    o.name?.toLowerCase().includes(orgSearch.toLowerCase())
  );

  return (
    <AppLayout>
      <div className="p-6 space-y-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <motion.h1
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-2xl font-black text-foreground flex items-center gap-2"
            >
              <Shield className="w-6 h-6 text-primary" />
              Administration Plateforme
            </motion.h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Gestion centralisee de tous les utilisateurs et organisations
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => queryClient.invalidateQueries({ queryKey: ["admin"] })}
            className="gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Actualiser
          </Button>
        </div>

        {statsLoading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Utilisateurs total" value={stats?.totalUsers ?? 0} icon={Users} color="bg-primary/10 text-primary" />
            <StatCard label="Organisations" value={stats?.totalOrgs ?? 0} icon={Building2} color="bg-purple-100 text-purple-600" />
            <StatCard label="Enquetes creees" value={stats?.totalSurveys ?? 0} icon={FileText} color="bg-emerald-100 text-emerald-600" />
            <StatCard label="Reponses collectees" value={stats?.totalResponses ?? 0} icon={BarChart3} color="bg-amber-100 text-amber-600" />
          </div>
        )}

        {stats?.tierDistribution && stats.tierDistribution.length > 0 && (
          <Card className="border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Distribution par plan</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-3">
              {stats.tierDistribution.map((t: any) => (
                <div key={t.tier} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-muted/50 border border-border/50">
                  <span className={cn("text-xs font-semibold px-2 py-0.5 rounded-full", TIER_COLOR[t.tier] ?? "bg-muted")}>{TIER_LABEL[t.tier] ?? t.tier}</span>
                  <span className="text-sm font-black text-foreground">{t.count}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="users">
          <TabsList className="mb-4">
            <TabsTrigger value="users" className="gap-2">
              <Users className="w-4 h-4" />
              Utilisateurs
            </TabsTrigger>
            <TabsTrigger value="organizations" className="gap-2">
              <Building2 className="w-4 h-4" />
              Organisations
            </TabsTrigger>
          </TabsList>

          <TabsContent value="users" className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher un utilisateur..."
                  className="pl-9"
                  value={userSearch}
                  onChange={e => setUserSearch(e.target.value)}
                />
              </div>
              <span className="text-sm text-muted-foreground">{filteredUsers.length} resultat(s)</span>
            </div>

            {usersLoading ? (
              <div className="space-y-2">{[...Array(6)].map((_, i) => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
            ) : (
              <div className="rounded-xl border border-border/50 overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border/50 bg-muted/30">
                      <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Utilisateur</th>
                      <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Role</th>
                      <th className="px-4 py-3 text-left font-semibold text-muted-foreground hidden md:table-cell">Organisation</th>
                      <th className="px-4 py-3 text-left font-semibold text-muted-foreground hidden lg:table-cell">Inscription</th>
                      <th className="px-4 py-3 text-center font-semibold text-muted-foreground">Statut</th>
                      <th className="px-4 py-3 text-right font-semibold text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((u: any, i: number) => (
                      <motion.tr
                        key={u.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.02 }}
                        className="border-b border-border/30 hover:bg-muted/20 transition-colors"
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <Avatar className="w-8 h-8">
                              <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
                                {u.fullName?.charAt(0)?.toUpperCase() ?? "?"}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-semibold text-foreground leading-tight">{u.fullName}</p>
                              <p className="text-xs text-muted-foreground">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <Badge className={cn("text-xs font-semibold", ROLE_COLOR[u.role] ?? "bg-muted")}>
                            {ROLE_LABEL[u.role] ?? u.role}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 hidden md:table-cell">
                          <span className="text-muted-foreground text-xs">{u.organizationName ?? "—"}</span>
                        </td>
                        <td className="px-4 py-3 hidden lg:table-cell">
                          <span className="text-muted-foreground text-xs">
                            {new Date(u.createdAt).toLocaleDateString("fr-GA", { day: "numeric", month: "short", year: "numeric" })}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          {u.isActive ? (
                            <span className="inline-flex items-center gap-1 text-xs text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full font-medium">
                              <CheckCircle2 className="w-3 h-3" />Actif
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs text-red-600 bg-red-100 px-2 py-0.5 rounded-full font-medium">
                              <XCircle className="w-3 h-3" />Inactif
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {u.role !== "SUPER_ADMIN" && (
                            <Button
                              variant="outline"
                              size="sm"
                              className={cn("text-xs h-7", u.isActive ? "text-red-600 border-red-200 hover:bg-red-50" : "text-emerald-600 border-emerald-200 hover:bg-emerald-50")}
                              onClick={() => patchUser.mutate({ id: u.id, data: { isActive: !u.isActive } })}
                            >
                              {u.isActive ? "Desactiver" : "Activer"}
                            </Button>
                          )}
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
                {filteredUsers.length === 0 && (
                  <div className="py-12 text-center text-muted-foreground text-sm">Aucun utilisateur trouve</div>
                )}
              </div>
            )}
          </TabsContent>

          <TabsContent value="organizations" className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher une organisation..."
                  className="pl-9"
                  value={orgSearch}
                  onChange={e => setOrgSearch(e.target.value)}
                />
              </div>
              <span className="text-sm text-muted-foreground">{filteredOrgs.length} resultat(s)</span>
            </div>

            {orgsLoading ? (
              <div className="space-y-2">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}</div>
            ) : (
              <div className="space-y-3">
                {filteredOrgs.map((org: any, i: number) => (
                  <motion.div
                    key={org.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                  >
                    <Card className="border-border/50 hover:shadow-sm transition-all">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                              <Building2 className="w-5 h-5 text-primary" />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <p className="font-bold text-foreground">{org.name}</p>
                                <Badge className={cn("text-xs", TIER_COLOR[org.subscriptionTier] ?? "bg-muted")}>
                                  {TIER_LABEL[org.subscriptionTier] ?? org.subscriptionTier}
                                </Badge>
                              </div>
                              <p className="text-xs text-muted-foreground mt-0.5">
                                Cree le {new Date(org.createdAt).toLocaleDateString("fr-GA", { day: "numeric", month: "long", year: "numeric" })}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 flex-shrink-0">
                            <div className="hidden sm:flex items-center gap-4 text-center">
                              <div>
                                <p className="text-base font-black text-foreground">{org.userCount}</p>
                                <p className="text-xs text-muted-foreground">utilisateurs</p>
                              </div>
                              <div>
                                <p className="text-base font-black text-foreground">{org.surveyCount}</p>
                                <p className="text-xs text-muted-foreground">enquetes</p>
                              </div>
                              <div>
                                <p className="text-base font-black text-foreground">{org.maxUsers}</p>
                                <p className="text-xs text-muted-foreground">max users</p>
                              </div>
                            </div>
                            <Button
                              variant="outline"
                              size="sm"
                              className="gap-1.5 text-xs"
                              onClick={() => { setEditOrg(org); setEditTier(org.subscriptionTier); }}
                            >
                              <Settings2 className="w-3.5 h-3.5" />
                              Modifier
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
                {filteredOrgs.length === 0 && (
                  <div className="py-12 text-center text-muted-foreground text-sm">Aucune organisation trouvee</div>
                )}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={!!editOrg} onOpenChange={v => { if (!v) setEditOrg(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Modifier l'organisation</DialogTitle>
          </DialogHeader>
          {editOrg && (
            <div className="space-y-4 py-2">
              <div>
                <p className="text-sm font-semibold text-foreground mb-1">Nom</p>
                <p className="text-sm text-muted-foreground">{editOrg.name}</p>
              </div>
              <div className="space-y-1.5">
                <p className="text-sm font-semibold text-foreground">Plan d'abonnement</p>
                <Select value={editTier} onValueChange={setEditTier}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["trial", "pro", "business", "enterprise"].map(t => (
                      <SelectItem key={t} value={t}>{TIER_LABEL[t]}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { key: "maxUsers", label: "Max utilisateurs" },
                  { key: "maxProjects", label: "Max projets" },
                  { key: "maxResponses", label: "Max reponses" },
                ].map(field => (
                  <div key={field.key} className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground">{field.label}</p>
                    <Input
                      type="number"
                      defaultValue={editOrg[field.key]}
                      id={`field-${field.key}`}
                      className="h-8 text-sm"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setEditOrg(null)}>Annuler</Button>
            <Button
              onClick={() => {
                if (!editOrg) return;
                const maxUsers = parseInt((document.getElementById("field-maxUsers") as HTMLInputElement)?.value ?? editOrg.maxUsers);
                const maxProjects = parseInt((document.getElementById("field-maxProjects") as HTMLInputElement)?.value ?? editOrg.maxProjects);
                const maxResponses = parseInt((document.getElementById("field-maxResponses") as HTMLInputElement)?.value ?? editOrg.maxResponses);
                patchOrg.mutate({ id: editOrg.id, data: { subscriptionTier: editTier, maxUsers, maxProjects, maxResponses } });
              }}
              disabled={patchOrg.isPending}
            >
              {patchOrg.isPending ? "Enregistrement..." : "Enregistrer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
