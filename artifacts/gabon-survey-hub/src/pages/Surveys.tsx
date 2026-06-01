import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useListSurveys, useCreateSurvey } from "@workspace/api-client-react";
import { Link, useLocation } from "wouter";
import { FileText, Plus, Search, BarChart3, ArrowRight, Globe, Archive, Edit3, MoreHorizontal } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  draft: { label: "Brouillon", color: "bg-muted text-muted-foreground" },
  published: { label: "Publie", color: "bg-emerald-100 text-emerald-700" },
  archived: { label: "Archive", color: "bg-orange-100 text-orange-700" },
};

export default function Surveys() {
  const [, navigate] = useLocation();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [createOpen, setCreateOpen] = useState(false);
  const [newSurvey, setNewSurvey] = useState({ title: "", description: "" });

  const { data: surveys, isLoading, refetch } = useListSurveys({ status: statusFilter !== "all" ? statusFilter as any : undefined });
  const { mutateAsync: createSurvey, isPending: creating } = useCreateSurvey();

  const filtered = surveys?.filter(s =>
    s.title.toLowerCase().includes(search.toLowerCase())
  ) ?? [];

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!newSurvey.title.trim()) return;
    try {
      const created = await createSurvey({ data: newSurvey });
      toast.success("Enquete creee !");
      setCreateOpen(false);
      setNewSurvey({ title: "", description: "" });
      navigate(`/surveys/${(created as any).id}/builder`);
    } catch {
      toast.error("Erreur lors de la creation");
    }
  }

  return (
    <AppLayout>
      <div className="p-6 space-y-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-foreground">Enquetes</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Gerez et suivez toutes vos enquetes de terrain</p>
          </div>
          <Button onClick={() => setCreateOpen(true)} className="gap-2" data-testid="button-create-survey">
            <Plus className="w-4 h-4" />
            Nouvelle enquete
          </Button>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Rechercher une enquete..."
              className="pl-9"
              data-testid="input-search-surveys"
            />
          </div>
          <div className="flex gap-2">
            {["all", "draft", "published", "archived"].map(s => (
              <Button
                key={s}
                variant={statusFilter === s ? "default" : "outline"}
                size="sm"
                onClick={() => setStatusFilter(s)}
                data-testid={`button-filter-${s}`}
              >
                {s === "all" ? "Toutes" : STATUS_LABELS[s]?.label}
              </Button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-48 rounded-xl" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-40" />
            <h3 className="text-lg font-bold text-foreground mb-2">Aucune enquete trouvee</h3>
            <p className="text-muted-foreground text-sm mb-4">Creez votre premiere enquete de terrain</p>
            <Button onClick={() => setCreateOpen(true)} data-testid="button-create-first-survey">
              <Plus className="w-4 h-4 mr-2" /> Creer une enquete
            </Button>
          </div>
        ) : (
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{ visible: { transition: { staggerChildren: 0.06 } } }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {filtered.map((survey: any) => {
              const statusInfo = STATUS_LABELS[survey.status] ?? STATUS_LABELS.draft;
              return (
                <motion.div
                  key={survey.id}
                  variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                >
                  <Card className="border-border/50 hover:shadow-md hover:border-primary/20 transition-all duration-200 group h-full">
                    <CardContent className="p-5 flex flex-col h-full">
                      <div className="flex items-start justify-between mb-3">
                        <div className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                          <FileText className="w-4 h-4 text-primary" />
                        </div>
                        <Badge className={cn("text-xs", statusInfo.color)}>{statusInfo.label}</Badge>
                      </div>

                      <h3 className="font-bold text-foreground mb-1 leading-tight">{survey.title}</h3>
                      {survey.description && <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{survey.description}</p>}

                      <div className="flex items-center gap-4 text-xs text-muted-foreground mt-auto mb-4">
                        <span className="flex items-center gap-1"><Edit3 className="w-3 h-3" />{survey.questionCount ?? 0} questions</span>
                        <span className="flex items-center gap-1"><BarChart3 className="w-3 h-3" />{survey.responseCount ?? 0} rep.</span>
                        {survey.geofencingEnabled && <span className="flex items-center gap-1 text-primary"><Globe className="w-3 h-3" />Geo</span>}
                      </div>

                      <div className="flex gap-2">
                        <Link href={`/surveys/${survey.id}/builder`} className="flex-1">
                          <Button variant="outline" size="sm" className="w-full text-xs gap-1.5" data-testid={`button-edit-survey-${survey.id}`}>
                            <Edit3 className="w-3.5 h-3.5" /> Modifier
                          </Button>
                        </Link>
                        <Link href={`/surveys/${survey.id}/responses`} className="flex-1">
                          <Button variant="default" size="sm" className="w-full text-xs gap-1.5" data-testid={`button-responses-survey-${survey.id}`}>
                            <BarChart3 className="w-3.5 h-3.5" /> Reponses
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Nouvelle enquete</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Titre de l'enquete</Label>
              <Input
                value={newSurvey.title}
                onChange={e => setNewSurvey(f => ({ ...f, title: e.target.value }))}
                placeholder="Ex: Enquete sante rurale 2025"
                required
                data-testid="input-survey-title"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Description (optionnelle)</Label>
              <Textarea
                value={newSurvey.description}
                onChange={e => setNewSurvey(f => ({ ...f, description: e.target.value }))}
                placeholder="Objectif et contexte de cette enquete..."
                rows={3}
                data-testid="input-survey-description"
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>Annuler</Button>
              <Button type="submit" disabled={creating} data-testid="button-confirm-create-survey">
                {creating ? "Creation..." : "Creer et ouvrir le constructeur"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
