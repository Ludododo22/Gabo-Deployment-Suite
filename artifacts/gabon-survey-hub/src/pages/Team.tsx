import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useListUsers, useInviteUser } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/AuthContext";
import { UserPlus, Shield, Users, ChevronDown, ChevronRight, Copy, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const ROLE_INFO: Record<string, { label: string; color: string; canInvite: string[] }> = {
  OWNER: { label: "Proprietaire", color: "bg-primary/10 text-primary", canInvite: ["ADMIN_AGENCE", "CHEF_EQUIPE", "ENQUETEUR"] },
  ADMIN_AGENCE: { label: "Admin Agence", color: "bg-purple-100 text-purple-700", canInvite: ["CHEF_EQUIPE", "ENQUETEUR"] },
  CHEF_EQUIPE: { label: "Chef d'equipe", color: "bg-amber-100 text-amber-700", canInvite: ["ENQUETEUR"] },
  ENQUETEUR: { label: "Enqueteur", color: "bg-emerald-100 text-emerald-700", canInvite: [] },
};

export default function Team() {
  const { user } = useAuth();
  const { data: users, isLoading, refetch } = useListUsers({});
  const { mutateAsync: inviteUser, isPending: inviting } = useInviteUser();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [invite, setInvite] = useState({ email: "", role: "ENQUETEUR" });
  const [inviteLink, setInviteLink] = useState("");
  const [copied, setCopied] = useState(false);

  const canInvite = ROLE_INFO[user?.role ?? ""]?.canInvite ?? [];

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await inviteUser({ data: invite }) as any;
      const link = `${window.location.origin}/invite/${res.token ?? "xxx"}`;
      setInviteLink(link);
      toast.success("Invitation creee !");
      refetch();
    } catch {
      toast.error("Erreur lors de l'invitation");
    }
  }

  function copyLink() {
    navigator.clipboard.writeText(inviteLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const roleGroups = ["OWNER", "ADMIN_AGENCE", "CHEF_EQUIPE", "ENQUETEUR"].map(role => ({
    role,
    members: (users as any[] ?? []).filter(u => u.role === role),
  }));

  return (
    <AppLayout>
      <div className="p-6 space-y-6 max-w-5xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-foreground">Equipe</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Gerez votre hierarchie d'enqueteurs</p>
          </div>
          {canInvite.length > 0 && (
            <Button onClick={() => setInviteOpen(true)} className="gap-2" data-testid="button-invite-user">
              <UserPlus className="w-4 h-4" />
              Inviter un membre
            </Button>
          )}
        </div>

        <div className="grid grid-cols-4 gap-4">
          {["OWNER", "ADMIN_AGENCE", "CHEF_EQUIPE", "ENQUETEUR"].map(role => {
            const count = (users as any[] ?? []).filter(u => u.role === role).length;
            const info = ROLE_INFO[role];
            return (
              <Card key={role} className="border-border/50">
                <CardContent className="p-4 text-center">
                  <p className={cn("text-xs font-semibold px-2 py-1 rounded-full mb-2 inline-block", info.color)}>{info.label}</p>
                  <p className="text-2xl font-black text-foreground">{count}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {isLoading ? (
          <div className="space-y-3">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
        ) : (
          <div className="space-y-6">
            {roleGroups.filter(g => g.members.length > 0).map(group => {
              const info = ROLE_INFO[group.role];
              return (
                <div key={group.role}>
                  <div className="flex items-center gap-2 mb-3">
                    <Badge className={cn("text-xs", info.color)}>{info.label}</Badge>
                    <span className="text-xs text-muted-foreground">({group.members.length})</span>
                  </div>
                  <div className="space-y-2">
                    {group.members.map((member: any) => (
                      <motion.div
                        key={member.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                      >
                        <Card className="border-border/50 hover:shadow-sm transition-all">
                          <CardContent className="p-4 flex items-center gap-4">
                            <Avatar className="w-9 h-9">
                              <AvatarFallback className="bg-primary/10 text-primary text-sm font-bold">
                                {member.fullName?.charAt(0)?.toUpperCase() ?? "?"}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-sm text-foreground">{member.fullName}</p>
                              <p className="text-xs text-muted-foreground">{member.email}</p>
                            </div>
                            <Badge variant={member.isActive ? "default" : "secondary"} className="text-xs">
                              {member.isActive ? "Actif" : "Inactif"}
                            </Badge>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Dialog open={inviteOpen} onOpenChange={v => { setInviteOpen(v); if (!v) { setInviteLink(""); setInvite({ email: "", role: "ENQUETEUR" }); } }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Inviter un membre</DialogTitle>
          </DialogHeader>
          {!inviteLink ? (
            <form onSubmit={handleInvite} className="space-y-4">
              <div className="space-y-1.5">
                <Label>Email</Label>
                <Input value={invite.email} onChange={e => setInvite(f => ({ ...f, email: e.target.value }))} type="email" placeholder="membre@email.com" required data-testid="input-invite-email" />
              </div>
              <div className="space-y-1.5">
                <Label>Role</Label>
                <Select value={invite.role} onValueChange={v => setInvite(f => ({ ...f, role: v }))}>
                  <SelectTrigger data-testid="select-invite-role">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {canInvite.map(r => (
                      <SelectItem key={r} value={r}>{ROLE_INFO[r]?.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setInviteOpen(false)}>Annuler</Button>
                <Button type="submit" disabled={inviting} data-testid="button-send-invite">
                  {inviting ? "Envoi..." : "Generer le lien d'invitation"}
                </Button>
              </DialogFooter>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="p-3 bg-emerald-50 text-emerald-700 rounded-lg flex items-center gap-2 text-sm">
                <CheckCircle2 className="w-4 h-4" />
                Invitation creee avec succes !
              </div>
              <div className="space-y-1.5">
                <Label>Lien d'invitation</Label>
                <div className="flex gap-2">
                  <Input value={inviteLink} readOnly className="text-xs" />
                  <Button variant="outline" onClick={copyLink} className="flex-shrink-0" data-testid="button-copy-invite-link">
                    {copied ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">Ce lien expire dans 7 jours. Partagez-le avec la personne invitee.</p>
              </div>
              <Button className="w-full" onClick={() => setInviteOpen(false)}>Fermer</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
