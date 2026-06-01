import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import AppLayout from "@/components/layout/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useGetSurvey, useCreateQuestion, useUpdateQuestion, useDeleteQuestion, useReorderQuestions, usePublishSurvey } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { motion, AnimatePresence, Reorder } from "framer-motion";
import {
  Plus, GripVertical, Trash2, ChevronDown, ChevronUp,
  Globe, CheckSquare, Circle, Type, AlignLeft, Hash, Star,
  ArrowLeft, Eye, Send, Settings2, Lock, Wrench, LayoutTemplate
} from "lucide-react";
import { cn } from "@/lib/utils";
import PackToolsPanel from "@/components/PackToolsPanel";
import type { PackTier } from "@/lib/packFeatures";
import { isFeatureAvailable } from "@/lib/packFeatures";

const QUESTION_TYPES_ALL = [
  { value: "text", label: "Texte court", icon: Type, minPack: "trial" as PackTier },
  { value: "number", label: "Nombre", icon: Hash, minPack: "trial" as PackTier },
  { value: "single_choice", label: "Choix unique", icon: Circle, minPack: "trial" as PackTier },
  { value: "multiple_choice", label: "Choix multiple", icon: CheckSquare, minPack: "trial" as PackTier },
  { value: "scale", label: "Echelle (1-5)", icon: Star, minPack: "trial" as PackTier },
  { value: "geolocation", label: "Geolocalisation GPS", icon: Globe, minPack: "trial" as PackTier },
  { value: "datetime", label: "Date / Heure", icon: AlignLeft, minPack: "trial" as PackTier },
  { value: "nps", label: "NPS (0-10)", icon: Hash, minPack: "pro" as PackTier },
  { value: "photo", label: "Upload photo", icon: Settings2, minPack: "pro" as PackTier },
  { value: "signature", label: "Signature", icon: Settings2, minPack: "pro" as PackTier },
  { value: "ranking", label: "Classement", icon: Settings2, minPack: "pro" as PackTier },
  { value: "matrix", label: "Matrice / Tableau", icon: Settings2, minPack: "business" as PackTier },
  { value: "audio", label: "Enregistrement audio", icon: Settings2, minPack: "business" as PackTier },
];

function QuestionCard({ question, onUpdate, onDelete, index }: { question: any; onUpdate: (id: string, data: any) => void; onDelete: (id: string) => void; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const [title, setTitle] = useState(question.title);
  const [options, setOptions] = useState<string[]>(
    Array.isArray(question.options) && question.options.length > 0 ? question.options : ["Option 1", "Option 2"]
  );

  const typeInfo = QUESTION_TYPES_ALL.find(t => t.value === question.type) ?? QUESTION_TYPES_ALL[0];
  const Icon = typeInfo.icon;
  const hasOptions = ["single_choice", "multiple_choice", "ranking"].includes(question.type);

  function save() {
    onUpdate(question.id, { title, ...(hasOptions ? { options } : {}) });
  }

  return (
    <Reorder.Item value={question} id={question.id} className="w-full">
      <Card className={cn("border-border/50 transition-all duration-150", expanded && "ring-2 ring-primary/20 shadow-md")}>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground transition-colors flex-shrink-0">
              <GripVertical className="w-4 h-4" />
            </div>
            <div className="w-6 h-6 bg-primary/10 text-primary rounded text-xs flex items-center justify-center font-bold flex-shrink-0">
              {index + 1}
            </div>
            <div className="flex-1 min-w-0">
              {expanded ? (
                <Input
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  onBlur={save}
                  className="text-sm font-medium h-8"
                  autoFocus
                />
              ) : (
                <p className="text-sm font-medium text-foreground truncate">{question.title}</p>
              )}
            </div>
            <Badge variant="secondary" className="text-xs flex-shrink-0 hidden sm:inline-flex">
              {typeInfo.label}
            </Badge>
            <div className="flex items-center gap-1 flex-shrink-0">
              <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => setExpanded(!expanded)}>
                {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 w-7 p-0 hover:text-destructive hover:bg-destructive/10"
                onClick={() => onDelete(question.id)}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>

          <AnimatePresence>
            {expanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-4 space-y-3 pt-3 border-t border-border">
                  {hasOptions && (
                    <div className="space-y-2">
                      <Label className="text-xs font-semibold">Options de reponse</Label>
                      {options.map((opt, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <div className={cn(
                            "w-4 h-4 border border-muted-foreground flex-shrink-0",
                            question.type === "multiple_choice" ? "rounded" : "rounded-full"
                          )} />
                          <Input
                            value={opt}
                            onChange={e => { const n = [...options]; n[i] = e.target.value; setOptions(n); }}
                            onBlur={save}
                            className="h-7 text-xs"
                          />
                          {options.length > 2 && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0 flex-shrink-0 hover:text-destructive"
                              onClick={() => { const n = options.filter((_, j) => j !== i); setOptions(n); save(); }}
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          )}
                        </div>
                      ))}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs gap-1"
                        onClick={() => setOptions([...options, `Option ${options.length + 1}`])}
                      >
                        <Plus className="w-3 h-3" />
                        Ajouter une option
                      </Button>
                    </div>
                  )}

                  {question.type === "scale" && (
                    <div className="p-3 bg-muted/40 rounded-lg">
                      <p className="text-xs text-muted-foreground">Echelle de 1 (tres mauvais) a 5 (excellent) — affichage automatique</p>
                    </div>
                  )}

                  {question.type === "nps" && (
                    <div className="p-3 bg-muted/40 rounded-lg">
                      <p className="text-xs text-muted-foreground">Echelle NPS standardisee de 0 a 10 — affichage automatique</p>
                    </div>
                  )}

                  {question.type === "geolocation" && (
                    <div className="p-3 bg-primary/5 border border-primary/10 rounded-lg">
                      <p className="text-xs text-primary font-medium">Capture automatique de la position GPS de l'enqueteur</p>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-1">
                    <Label className="text-xs font-medium">Reponse obligatoire</Label>
                    <Switch
                      checked={question.required ?? false}
                      onCheckedChange={v => onUpdate(question.id, { required: v })}
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>
    </Reorder.Item>
  );
}

export default function SurveyBuilder() {
  const { id } = useParams();
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const [addType, setAddType] = useState("text");
  const [addTitle, setAddTitle] = useState("");
  const [adding, setAdding] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [rightTab, setRightTab] = useState<"tools" | "settings">("tools");

  const userPack = (user?.organization?.subscriptionTier ?? "trial") as PackTier;

  const { data: survey, isLoading, refetch } = useGetSurvey(id!);
  const { mutateAsync: createQuestion } = useCreateQuestion();
  const { mutateAsync: updateQuestion } = useUpdateQuestion();
  const { mutateAsync: deleteQuestion } = useDeleteQuestion();
  const { mutateAsync: reorderQuestions } = useReorderQuestions();
  const { mutateAsync: publishSurvey } = usePublishSurvey();

  const [questions, setQuestions] = useState<any[]>([]);

  useEffect(() => {
    if (survey?.questions) setQuestions(survey.questions as any[]);
  }, [survey]);

  const availableTypes = QUESTION_TYPES_ALL.filter(t => isFeatureAvailable(t.minPack, userPack));
  const lockedTypes = QUESTION_TYPES_ALL.filter(t => !isFeatureAvailable(t.minPack, userPack));

  async function handleAddQuestion(e: React.FormEvent) {
    e.preventDefault();
    if (!addTitle.trim()) return;
    setAdding(true);
    try {
      await createQuestion({ surveyId: id!, data: { type: addType as any, title: addTitle, orderIndex: questions.length } });
      setAddTitle("");
      refetch();
      toast.success("Question ajoutee");
    } catch { toast.error("Erreur lors de l'ajout"); }
    finally { setAdding(false); }
  }

  async function handleUpdate(questionId: string, data: any) {
    try {
      await updateQuestion({ surveyId: id!, questionId, data });
      refetch();
    } catch { toast.error("Erreur de sauvegarde"); }
  }

  async function handleDelete(questionId: string) {
    try {
      await deleteQuestion({ surveyId: id!, questionId });
      refetch();
      toast.success("Question supprimee");
    } catch { toast.error("Erreur lors de la suppression"); }
  }

  async function handleReorder(newOrder: any[]) {
    setQuestions(newOrder);
    try {
      await reorderQuestions({ surveyId: id!, data: { questionIds: newOrder.map(q => q.id) } });
    } catch { toast.error("Erreur de tri"); }
  }

  async function handlePublish() {
    setPublishing(true);
    try {
      await publishSurvey({ id: id! });
      toast.success("Enquete publiee avec succes");
      navigate(`/surveys/${id}`);
    } catch { toast.error("Erreur lors de la publication"); }
    finally { setPublishing(false); }
  }

  if (isLoading) return (
    <AppLayout>
      <div className="p-6 space-y-4 max-w-5xl mx-auto">
        <Skeleton className="h-10 w-64" />
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-3">
            {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
          </div>
          <Skeleton className="h-96 rounded-xl" />
        </div>
      </div>
    </AppLayout>
  );

  const s = survey as any;

  return (
    <AppLayout>
      <div className="flex flex-col h-full">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-card">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => navigate("/surveys")} className="gap-1.5">
              <ArrowLeft className="w-4 h-4" />
              Enquetes
            </Button>
            <div className="hidden sm:block w-px h-5 bg-border" />
            <div className="hidden sm:block">
              <p className="font-bold text-foreground text-sm leading-tight">{s?.title}</p>
              <p className="text-xs text-muted-foreground">{questions.length} question{questions.length !== 1 ? "s" : ""}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => navigate(`/survey/${id}/fill`)} className="gap-1.5">
              <Eye className="w-3.5 h-3.5" />
              Apercu
            </Button>
            <Button
              size="sm"
              onClick={handlePublish}
              disabled={publishing || questions.length === 0}
              className="gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              {publishing ? "Publication..." : "Publier"}
            </Button>
          </div>
        </div>

        <div className="flex-1 overflow-hidden flex">
          <div className="flex-1 overflow-y-auto p-6">
            <div className="max-w-2xl mx-auto space-y-4">
              {questions.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-16 bg-muted/20 rounded-2xl border-2 border-dashed border-border"
                >
                  <LayoutTemplate className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-30" />
                  <p className="text-sm font-semibold text-foreground mb-1">Aucune question pour l'instant</p>
                  <p className="text-xs text-muted-foreground">Ajoutez des questions ci-dessous ou utilisez un modele de la plateforme</p>
                </motion.div>
              ) : (
                <Reorder.Group axis="y" values={questions} onReorder={handleReorder} className="space-y-3">
                  {questions.map((q, i) => (
                    <QuestionCard
                      key={q.id}
                      question={q}
                      index={i}
                      onUpdate={handleUpdate}
                      onDelete={handleDelete}
                    />
                  ))}
                </Reorder.Group>
              )}

              <Card className="border-dashed border-2 border-border/60 bg-muted/10">
                <CardContent className="p-4">
                  <form onSubmit={handleAddQuestion} className="space-y-3">
                    <p className="text-sm font-semibold text-foreground flex items-center gap-2">
                      <Plus className="w-4 h-4" />
                      Ajouter une question
                    </p>
                    <div className="flex gap-2">
                      <Select value={addType} onValueChange={setAddType}>
                        <SelectTrigger className="w-52 h-9 text-xs flex-shrink-0">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {availableTypes.length > 0 && (
                            <>
                              <div className="px-2 py-1">
                                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Disponibles</p>
                              </div>
                              {availableTypes.map(t => (
                                <SelectItem key={t.value} value={t.value} className="text-xs">
                                  <div className="flex items-center gap-2">
                                    <t.icon className="w-3.5 h-3.5" />
                                    {t.label}
                                  </div>
                                </SelectItem>
                              ))}
                            </>
                          )}
                          {lockedTypes.length > 0 && (
                            <>
                              <div className="px-2 py-1 mt-1 border-t border-border">
                                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Plan superieur requis</p>
                              </div>
                              {lockedTypes.map(t => (
                                <SelectItem key={t.value} value={t.value} disabled className="text-xs opacity-50">
                                  <div className="flex items-center gap-2">
                                    <Lock className="w-3.5 h-3.5" />
                                    {t.label}
                                  </div>
                                </SelectItem>
                              ))}
                            </>
                          )}
                        </SelectContent>
                      </Select>
                      <Input
                        value={addTitle}
                        onChange={e => setAddTitle(e.target.value)}
                        placeholder="Intitulez votre question..."
                        className="h-9 text-sm flex-1"
                        data-testid="input-question-title"
                      />
                      <Button
                        type="submit"
                        size="sm"
                        disabled={adding || !addTitle.trim()}
                        className="h-9 flex-shrink-0"
                        data-testid="button-add-question"
                      >
                        {adding ? "..." : "Ajouter"}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="hidden lg:flex flex-col w-72 border-l border-border overflow-y-auto">
            <div className="p-4 border-b border-border">
              <div className="flex items-center gap-2">
                <Button
                  variant={rightTab === "tools" ? "default" : "ghost"}
                  size="sm"
                  className="flex-1 h-8 text-xs gap-1.5"
                  onClick={() => setRightTab("tools")}
                >
                  <Wrench className="w-3.5 h-3.5" />
                  Outils
                </Button>
                <Button
                  variant={rightTab === "settings" ? "default" : "ghost"}
                  size="sm"
                  className="flex-1 h-8 text-xs gap-1.5"
                  onClick={() => setRightTab("settings")}
                >
                  <Settings2 className="w-3.5 h-3.5" />
                  Parametres
                </Button>
              </div>
            </div>

            <div className="flex-1 p-4 overflow-y-auto">
              {rightTab === "tools" ? (
                <PackToolsPanel userPack={userPack} />
              ) : (
                <SurveySettings survey={s} id={id!} />
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

function SurveySettings({ survey, id }: { survey: any; id: string }) {
  const [, navigate] = useLocation();
  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Informations de l'enquete</p>
        <div className="space-y-3">
          <div className="p-3 bg-muted/40 rounded-lg">
            <p className="text-xs text-muted-foreground mb-0.5">Titre</p>
            <p className="text-sm font-semibold text-foreground">{survey?.title}</p>
          </div>
          {survey?.description && (
            <div className="p-3 bg-muted/40 rounded-lg">
              <p className="text-xs text-muted-foreground mb-0.5">Description</p>
              <p className="text-xs text-foreground leading-relaxed">{survey.description}</p>
            </div>
          )}
          <div className="p-3 bg-muted/40 rounded-lg">
            <p className="text-xs text-muted-foreground mb-0.5">Statut</p>
            <Badge className={cn("text-xs", survey?.status === "published" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600")}>
              {survey?.status === "published" ? "Publie" : survey?.status === "archived" ? "Archive" : "Brouillon"}
            </Badge>
          </div>
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Acces rapide</p>
        <div className="space-y-2">
          <Button
            variant="outline"
            size="sm"
            className="w-full text-xs h-8 gap-1.5 justify-start"
            onClick={() => navigate(`/surveys/${id}`)}
          >
            <Settings2 className="w-3.5 h-3.5" />
            Voir le detail
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="w-full text-xs h-8 gap-1.5 justify-start"
            onClick={() => navigate(`/surveys/${id}/responses`)}
          >
            <Settings2 className="w-3.5 h-3.5" />
            Voir les reponses
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="w-full text-xs h-8 gap-1.5 justify-start"
            onClick={() => navigate(`/survey/${id}/fill`)}
          >
            <Eye className="w-3.5 h-3.5" />
            Mode apercu
          </Button>
        </div>
      </div>
    </div>
  );
}
