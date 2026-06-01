import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/contexts/AuthContext";
import { useGetOrganization, useListPlans, useUpgradePlan } from "@workspace/api-client-react";
import { toast } from "sonner";
import { Settings2, Building2, CreditCard, Bell, Shield, Globe, CheckCircle2, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "wouter";

const PLAN_LABELS: Record<string, string> = {
  trial: "Essai gratuit",
  pro: "Pro",
  business: "Business",
  enterprise: "Enterprise",
};

export default function Settings() {
  const { user } = useAuth();
  const { data: org } = useGetOrganization(user?.organizationId ?? "") as any;
  const { data: plans } = useListPlans() as any;
  const { mutateAsync: upgradePlan, isPending: upgrading } = useUpgradePlan();

  const [notifyEmail, setNotifyEmail] = useState(true);
  const [notifySync, setNotifySync] = useState(true);

  async function handleUpgrade(planId: string) {
    try {
      await upgradePlan({ id: user?.organizationId ?? "", data: { planId } });
      toast.success("Plan mis a jour !");
    } catch { toast.error("Erreur lors de la mise a jour"); }
  }

  const tabs = [
    { id: "org", label: "Organisation", icon: Building2 },
    { id: "plan", label: "Abonnement", icon: CreditCard },
    { id: "notif", label: "Notifications", icon: Bell },
    { id: "security", label: "Securite", icon: Shield },
  ];
  const [activeTab, setActiveTab] = useState("org");

  return (
    <AppLayout>
      <div className="p-6 max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-black text-foreground">Parametres</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Configuration de votre organisation et de votre compte</p>
        </div>

        <div className="flex gap-2 border-b border-border">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={cn(
                "flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors",
                activeTab === t.id
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
              data-testid={`tab-settings-${t.id}`}
            >
              <t.icon className="w-4 h-4" />
              {t.label}
            </button>
          ))}
        </div>

        {activeTab === "org" && (
          <div className="space-y-4">
            <Card className="border-border/50">
              <CardHeader className="pb-3"><CardTitle className="text-base font-bold">Informations de l'organisation</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Nom de l'organisation</Label>
                    <Input defaultValue={(org as any)?.name ?? ""} placeholder="Nom de votre organisation" data-testid="input-org-name" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Email de contact</Label>
                    <Input defaultValue={user?.email ?? ""} type="email" data-testid="input-org-email" />
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                  <div>
                    <p className="text-sm font-medium">Plan actuel</p>
                    <p className="text-xs text-muted-foreground">{PLAN_LABELS[(org as any)?.subscriptionTier ?? "trial"]}</p>
                  </div>
                  <Badge className="bg-primary/10 text-primary">{PLAN_LABELS[(org as any)?.subscriptionTier ?? "trial"]}</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                  <div>
                    <p className="text-sm font-medium">Utilisation</p>
                    <p className="text-xs text-muted-foreground">{(org as any)?.currentUsers ?? 0} / {(org as any)?.maxUsers ?? 1} utilisateurs</p>
                  </div>
                </div>
                <Button data-testid="button-save-org-settings">Enregistrer les modifications</Button>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "plan" && (
          <div className="space-y-4">
            {Array.isArray(plans) && plans.map((plan: any) => (
              <Card key={plan.id} className={cn("border-border/50", plan.id === (org as any)?.subscriptionTier && "ring-2 ring-primary")}>
                <CardContent className="p-5 flex items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-bold text-foreground">{plan.name}</p>
                      {plan.id === (org as any)?.subscriptionTier && <Badge className="text-xs bg-primary/10 text-primary">Plan actuel</Badge>}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {plan.priceFcfa === 0 ? "Gratuit" : plan.priceFcfa === -1 ? "Sur devis" : `${plan.priceFcfa.toLocaleString()} FCFA/mois`}
                    </p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2">
                      {plan.features?.slice(0, 3).map((f: string) => (
                        <span key={f} className="text-xs text-muted-foreground flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-primary" />{f}
                        </span>
                      ))}
                    </div>
                  </div>
                  {plan.id !== (org as any)?.subscriptionTier && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleUpgrade(plan.id)}
                      disabled={upgrading}
                      data-testid={`button-upgrade-${plan.id}`}
                    >
                      Passer au {plan.name}
                      <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {activeTab === "notif" && (
          <Card className="border-border/50">
            <CardHeader className="pb-3"><CardTitle className="text-base font-bold">Preferences de notification</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {[
                { label: "Notifications par email", description: "Recevez un email lors de nouvelles reponses", value: notifyEmail, onChange: setNotifyEmail },
                { label: "Alertes de synchronisation", description: "Etre notifie des echecs de synchronisation", value: notifySync, onChange: setNotifySync },
              ].map(item => (
                <div key={item.label} className="flex items-center justify-between p-3 border border-border rounded-lg">
                  <div>
                    <p className="text-sm font-medium">{item.label}</p>
                    <p className="text-xs text-muted-foreground">{item.description}</p>
                  </div>
                  <Switch checked={item.value} onCheckedChange={item.onChange} />
                </div>
              ))}
              <Button data-testid="button-save-notifications">Enregistrer</Button>
            </CardContent>
          </Card>
        )}

        {activeTab === "security" && (
          <Card className="border-border/50">
            <CardHeader className="pb-3"><CardTitle className="text-base font-bold">Securite du compte</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label>Nouveau mot de passe</Label>
                <Input type="password" placeholder="••••••••" data-testid="input-new-password" />
              </div>
              <div className="space-y-1.5">
                <Label>Confirmer le mot de passe</Label>
                <Input type="password" placeholder="••••••••" data-testid="input-confirm-password" />
              </div>
              <div className="flex items-center gap-2 p-3 bg-primary/5 rounded-lg text-sm text-primary">
                <Shield className="w-4 h-4" />
                <span>Toutes les communications sont chiffrees (TLS 1.3)</span>
              </div>
              <Button data-testid="button-change-password">Changer le mot de passe</Button>
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
