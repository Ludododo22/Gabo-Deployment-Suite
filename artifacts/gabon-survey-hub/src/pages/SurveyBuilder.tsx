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
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetSurvey, useCreateQuestion, useUpdateQuestion, useDeleteQuestion, useReorderQuestions, usePublishSurvey } from "@workspace/api-client-react";
import { toast } from "sonner";
import { motion, AnimatePresence, Reorder } from "framer-motion";
import {
  Plus, GripVertical, Trash2, ChevronDown, ChevronUp, Globe, CheckSquare,
  Circle, Type, AlignLeft, Hash, Star, ArrowLeft, Eye, Send, Settings2
} from "lucide-react";
import { cn } from "@/lib/utils";

const QUESTION_TYPES = [
  { value: "text", label: "Texte court", icon: Type },
  { value: "number", label: "Nombre", icon: Hash },
  { value: "single_choice", label: "Choix unique", icon: Circle },
  { value: "multiple_choice", label: "Choix multiple", icon: CheckSquare },
  { value: "scale", label: "Note (1-5)", icon: Star },
  { value: "nps", label: "NPS (0-10)", icon: Hash },
  { value: "geolocation", label: "Geolocalisation", icon: Globe },
  { value: "datetime", label: "Date / Heure", icon: AlignLeft },
  { value: "ranking", label: "Classement", icon: Settings2 },
];

function QuestionCard({ question, onUpdate, onDelete, index }: { question: any; onUpdate: (id: string, data: any) => void; onDelete: (id: string) => void; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const [title, setTitle] = useState(question.title);
  const [options, setOptions] = useState<string[]>(question.options ?? ["Option 1", "Option 2"]);
  const typeInfo = QUESTION_TYPES.find(t => t.value === question.type) ?? QUESTION_TYPES[0];
  const Icon = typeInfo.icon;

  function save() {
    onUpdate(question.id, { title, options: ["radio", "checkbox"].includes(question.type) ? options : undefined });
  }

  return (
    <Reorder.Item value={question} id={question.id} className="w-full">
      <Card className={cn("border-border/50 transition-all duration-150", expanded && "ring-2 ring-primary/20 shadow-md")}>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground transition-colors">
              <GripVertical className="w-4 h-4" />
            </div>
            <div className="w-7 h-7 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
              <Icon className="w-3.5 h-3.5 text-primary" />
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
            <Badge variant="secondary" className="text-xs flex-shrink-0">{typeInfo.label}</Badge>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => setExpanded(!expanded)}>
                {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </Button>
              <Button variant="ghost" size="sm" className="h-7 w-7 p-0 hover:text-destructive" onClick={() => onDelete(question.id)}>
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
                  {["radio", "checkbox"].includes(question.type) && (
                    <div className="space-y-2">
                      <Label className="text-xs">Options de reponse</Label>
                      {options.map((opt, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <div className="w-4 h-4 rounded-full border border-muted-foreground flex-shrink-0" />
                          <Input
                            value={opt}
                            onChange={e => { const n = [...options]; n[i] = e.target.value; setOptions(n); }}
                            onBlur={save}
                            className="h-7 text-xs"
                          />
                          {options.length > 2 && (
                            <Button variant="ghost" size="sm" className="h-7 w-7 p-0 flex-shrink-0" onClick={() => { setOptions(options.filter((_, j) => j !== i)); }}>
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          )}
                        </div>
                      ))}
                      <Button variant="ghost" size="sm" className="h-7 text-xs gap-1" onClick={() => setOptions([...options, `Option ${options.length + 1}`])}>
                        <Plus className="w-3 h-3" /> Ajouter une option
                      </Button>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <Label className="text-xs">Reponse obligatoire</Label>
                    <Switch
                      checked={question.required}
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
  const [addType, setAddType] = useState("text");
  const [addTitle, setAddTitle] = useState("");
  const [adding, setAdding] = useState(false);
  const [publishing, setPublishing] = useState(false);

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

  async function handleAddQuestion(e: React.FormEvent) {
    e.preventDefault();
    if (!addTitle.trim()) return;
    setAdding(true);
    try {
      await createQuestion({ surveyId: id!, data: { type: addType, title: addTitle } });
      setAddTitle("");
      refetch();
      toast.success("Question ajoutee !");
    } catch { toast.error("Erreur"); }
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
    } catch { toast.error("Erreur"); }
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
      toast.success("Enquete publiee avec succes !");
      navigate(`/surveys/${id}`);
    } catch { toast.error("Erreur lors de la publication"); }
    finally { setPublishing(false); }
  }

  if (isLoading) return (
    <AppLayout>
      <div className="p-6 space-y-4"><Skeleton className="h-10 w-64" /><Skeleton className="h-96 w-full" /></div>
    </AppLayout>
  );

  return (
    <AppLayout>
      <div className="p-6 max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => navigate("/surveys")} className="gap-1">
              <ArrowLeft className="w-4 h-4" /> Retour
            </Button>
            <div>
              <h1 className="text-xl font-black text-foreground">{(survey as any)?.title}</h1>
              <p className="text-xs text-muted-foreground">{questions.length} question{questions.length !== 1 ? "s" : ""}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => navigate(`/survey/${id}/fill`)} className="gap-1.5">
              <Eye className="w-3.5 h-3.5" /> Apercu
            </Button>
            <Button size="sm" onClick={handlePublish} disabled={publishing || questions.length === 0} className="gap-1.5">
              <Send className="w-3.5 h-3.5" />
              {publishing ? "Publication..." : "Publier"}
            </Button>
          </div>
        </div>

        <div className="space-y-4">
          {questions.length === 0 ? (
            <div className="text-center py-16 bg-muted/30 rounded-xl border-2 border-dashed border-border">
              <Plus className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-40" />
              <p className="text-sm font-medium text-muted-foreground">Ajoutez votre premiere question</p>
            </div>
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

          <Card className="border-dashed border-2 border-border/60 bg-muted/20">
            <CardContent className="p-4">
              <form onSubmit={handleAddQuestion} className="space-y-3">
                <p className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <Plus className="w-4 h-4" /> Ajouter une question
                </p>
                <div className="flex gap-2">
                  <Select value={addType} onValueChange={setAddType}>
                    <SelectTrigger className="w-48 h-9 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {QUESTION_TYPES.map(t => (
                        <SelectItem key={t.value} value={t.value} className="text-xs">
                          <div className="flex items-center gap-2"><t.icon className="w-3.5 h-3.5" />{t.label}</div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    value={addTitle}
                    onChange={e => setAddTitle(e.target.value)}
                    placeholder="Titre de la question..."
                    className="h-9 text-sm flex-1"
                    data-testid="input-question-title"
                  />
                  <Button type="submit" size="sm" disabled={adding || !addTitle.trim()} className="h-9" data-testid="button-add-question">
                    {adding ? "..." : "Ajouter"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
