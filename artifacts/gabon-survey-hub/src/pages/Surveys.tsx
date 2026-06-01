import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useListSurveys, useCreateSurvey, useCreateQuestion } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/AuthContext";
import { Link, useLocation } from "wouter";
import { FileText, Plus, Search, BarChart3, Edit3, Globe, LayoutTemplate, Lock } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import TemplateGallery from "@/components/TemplateGallery";
import { SURVEY_TEMPLATES, type SurveyTemplate } from "@/lib/surveyTemplates";
import type { PackTier } from "@/lib/packFeatures";

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  draft: { label: "Brouillon", color: "bg-slate-100 text-slate-600" },
  published: { label: "Publie", color: "bg-emerald-100 text-emerald-700" },
  archived: { label: "Archive", color: "bg-orange-100 text-orange-700" },
};

const CAN_CREATE_ROLES = ["OWNER", "ADMIN_AGENCE", "CHEF_EQUIPE", "SUPER_ADMIN"];

export default function Surveys() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [createOpen, setCreateOpen] = useState(false);
  const [newSurvey, setNewSurvey] = useState({ title: "", description: "" });
  const [templateLoading, setTemplateLoading] = useState(false);

  const { data: surveys, isLoading, refetch } = useListSurveys({ status: statusFilter !== "all" ? statusFilter as any : undefined });
  const { mutateAsync: createSurvey, isPending: creating } = useCreateSurvey();
  const { mutateAsync: createQuestion } = useCreateQuestion();

  const userPack = (user?.organization?.subscriptionTier ?? "trial") as PackTier;
  const canCreate = CAN_CREATE_ROLES.includes(user?.role ?? "");

  const filtered = (surveys as any[] | undefined)?.filter((s: any) =>
    s.title.toLowerCase().includes(search.toLowerCase())
  ) ?? [];

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!newSurvey.title.trim()) return;
    try {
      const created = await createSurvey({ data: newSurvey }) as any;
      toast.success("Enquete creee");
      setCreateOpen(false);
      setNewSurvey({ title: "", description: "" });
      navigate(`/surveys/${created.id}/builder`);
    } catch {
      toast.error("Erreur lors de la creation");
    }
  }

  async function handleUseTemplate(template: SurveyTemplate) {
    setTemplateLoading(true);
    try {
      const created = await createSurvey({ data: { title: template.title, description: template.description } }) as any;
      const surveyId = created.id;

      for (let i = 0; i < template.questions.length; i++) {
        const q = template.questions[i];
        await createQuestion({
          surveyId,
          data: {
            type: q.type as any,
            title: q.title,
            required: q.required,
            options: q.options ?? [],
            orderIndex: i,
          },
        });
      }

      toast.success(`Enquete creee depuis le modele "${template.title}"`);
      refetch();
      navigate(`/surveys/${surveyId}/builder`);
    } catch {
      toast.error("Erreur lors de la creation depuis le modele");
    } finally {
      setTemplateLoading(false);
    }
  }

  return (
    <AppLayout>
      <div className="p-6 space-y-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-foreground">Enquetes</h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Gerez et suivez toutes vos enquetes de terrain
            </p>
          </div>
          {canCreate && (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={() => navigate("/surveys?tab=templates")}
                className="gap-2 hidden sm:flex"
                data-testid="button-browse-templates"
              >
                <LayoutTemplate className="w-4 h-4" />
                Modeles
              </Button>
              <Button onClick={() => setCreateOpen(true)} className="gap-2" data-testid="button-create-survey">
                <Plus className="w-4 h-4" />
                Nouvelle enquete
              </Button>
            </div>
          )}
        </div>

        <Tabs defaultValue="surveys">
          <TabsList className="mb-4">
            <TabsTrigger value="surveys" className="gap-2">
              <FileText className="w-4 h-4" />
              Mes Enquetes
              {surveys && surveys.length > 0 && (
                <Badge variant="secondary" className="ml-1 text-xs px-1.5 py-0">{surveys.length}</Badge>
              )}
            </TabsTrigger>
            {canCreate && (
              <TabsTrigger value="templates" className="gap-2">
                <LayoutTemplate className="w-4 h-4" />
                Modeles de la plateforme
              </TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="surveys" className="space-y-4">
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
                    className="text-xs"
                  >
                    {s === "all" ? "Toutes" : STATUS_LABELS[s]?.label}
                  </Button>
                ))}
              </div>
            </div>

            {isLoading ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-52 rounded-xl" />)}
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-20 bg-muted/20 rounded-2xl border-2 border-dashed border-border">
                <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-30" />
                <h3 className="text-lg font-bold text-foreground mb-2">Aucune enquete trouvee</h3>
                <p className="text-muted-foreground text-sm mb-5">
                  {canCreate
                    ? "Creez votre premiere enquete ou utilisez un modele existant"
                    : "Aucune enquete ne vous a ete assignee pour le moment"}
                </p>
                {canCreate && (
                  <div className="flex items-center justify-center gap-3">
                    <Button onClick={() => setCreateOpen(true)} data-testid="button-create-first-survey">
                      <Plus className="w-4 h-4 mr-2" />
                      Creer une enquete
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <motion.div
                initial="hidden"
                animate="visible"
                variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
                className="grid md:grid-cols-2 lg:grid-cols-3 gap-4"
              >
                {filtered.map((survey: any) => {
                  const statusInfo = STATUS_LABELS[survey.status] ?? STATUS_LABELS.draft;
                  return (
                    <motion.div
                      key={survey.id}
                      variants={{ hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0 } }}
                    >
                      <Card className="border-border/50 hover:shadow-md hover:border-primary/20 transition-all duration-200 group h-full">
                        <CardContent className="p-5 flex flex-col h-full">
                          <div className="flex items-start justify-between mb-3">
                            <div className="w-9 h-9 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                              <FileText className="w-4 h-4 text-primary" />
                            </div>
                            <Badge className={cn("text-xs", statusInfo.color)}>{statusInfo.label}</Badge>
                          </div>

                          <h3 className="font-bold text-foreground mb-1 leading-tight text-sm">{survey.title}</h3>
                          {survey.description && (
                            <p className="text-xs text-muted-foreground line-clamp-2 mb-3 leading-relaxed">{survey.description}</p>
                          )}

                          <div className="flex items-center gap-3 text-xs text-muted-foreground mt-auto mb-4">
                            <span className="flex items-center gap-1">
                              <Edit3 className="w-3 h-3" />
                              {survey.questionCount ?? 0} question{(survey.questionCount ?? 0) !== 1 ? "s" : ""}
                            </span>
                            <span className="flex items-center gap-1">
                              <BarChart3 className="w-3 h-3" />
                              {survey.responseCount ?? 0} rep.
                            </span>
                            {survey.geofencingEnabled && (
                              <span className="flex items-center gap-1 text-primary">
                                <Globe className="w-3 h-3" />Geo
                              </span>
                            )}
                          </div>

                          <div className="flex gap-2">
                            {canCreate ? (
                              <>
                                <Link href={`/surveys/${survey.id}/builder`} className="flex-1">
                                  <Button variant="outline" size="sm" className="w-full text-xs gap-1.5 h-8" data-testid={`button-edit-survey-${survey.id}`}>
                                    <Edit3 className="w-3.5 h-3.5" />Modifier
                                  </Button>
                                </Link>
                                <Link href={`/surveys/${survey.id}`} className="flex-1">
                                  <Button size="sm" className="w-full text-xs gap-1.5 h-8" data-testid={`button-detail-survey-${survey.id}`}>
                                    <BarChart3 className="w-3.5 h-3.5" />Detail
                                  </Button>
                                </Link>
                              </>
                            ) : (
                              <Link href={`/survey/${survey.id}/fill`} className="flex-1">
                                <Button size="sm" className="w-full text-xs gap-1.5 h-8">
                                  Repondre
                                </Button>
                              </Link>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </motion.div>
            )}
          </TabsContent>

          {canCreate && (
            <TabsContent value="templates">
              <div className="mb-4 p-4 bg-primary/5 border border-primary/20 rounded-xl">
                <div className="flex items-start gap-3">
                  <LayoutTemplate className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-foreground">Modeles professionnels GabonSurveyHub</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Ces modeles sont crees et valides par l'equipe GabonSurveyHub. Selectionnez un modele, personnalisez-le dans le constructeur, puis publiez votre enquete.
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="secondary" className="text-xs gap-1">
                        Plan actuel : <span className="font-bold capitalize">{userPack}</span>
                      </Badge>
                      {userPack !== "enterprise" && (
                        <Button variant="link" size="sm" className="text-xs h-auto p-0 gap-1" onClick={() => navigate("/pricing")}>
                          Voir les plans superieurs
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <TemplateGallery
                userPack={userPack}
                onUseTemplate={handleUseTemplate}
                loading={templateLoading}
              />
            </TabsContent>
          )}
        </Tabs>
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
              <Label>Description <span className="text-muted-foreground font-normal">(optionnelle)</span></Label>
              <Textarea
                value={newSurvey.description}
                onChange={e => setNewSurvey(f => ({ ...f, description: e.target.value }))}
                placeholder="Objectif et contexte de cette enquete..."
                rows={3}
                data-testid="input-survey-description"
              />
            </div>
            <div className="p-3 bg-muted/40 rounded-lg border border-border/50 text-xs text-muted-foreground">
              Vous pouvez aussi partir d'un modele de la plateforme dans l'onglet <strong>Modeles</strong>.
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
