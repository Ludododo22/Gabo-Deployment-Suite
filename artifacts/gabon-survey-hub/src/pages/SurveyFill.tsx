import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useGetSurvey, useSubmitResponse } from "@workspace/api-client-react";
import { Globe, MapPin, CheckCircle2, ArrowLeft, ArrowRight, Send, WifiOff } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

function usePublicSurvey(id: string) {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    setIsLoading(true);
    fetch(`${BASE}/api/public/surveys/${id}`)
      .then(r => r.ok ? r.json() : null)
      .then(d => { setData(d); setIsLoading(false); })
      .catch(() => setIsLoading(false));
  }, [id]);
  return { data, isLoading };
}

export default function SurveyFill() {
  const { id } = useParams();
  const [, navigate] = useLocation();
  const { user, token } = useAuth();

  const isAuthenticated = !!token && !!user;

  const { data: authSurvey } = useGetSurvey(id!, { query: { enabled: isAuthenticated } });
  const { data: publicSurveyData, isLoading: publicLoading } = usePublicSurvey(id!);
  const { mutateAsync: submitResponse, isPending: submitting } = useSubmitResponse();

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [submitted, setSubmitted] = useState(false);
  const [startTime] = useState(Date.now());

  const survey: any = isAuthenticated ? authSurvey : publicSurveyData;
  const questions: any[] = survey?.questions ?? [];
  const current = questions[currentIdx];
  const progress = questions.length > 0 ? (currentIdx / questions.length) * 100 : 0;

  function setAnswer(questionId: string, value: any) {
    setAnswers(a => ({ ...a, [questionId]: value }));
  }

  function handleCheckbox(questionId: string, option: string, checked: boolean) {
    const cur = answers[questionId] ?? [];
    const next = checked ? [...cur, option] : cur.filter((v: string) => v !== option);
    setAnswer(questionId, next);
  }

  async function handleSubmit() {
    const duration = Math.floor((Date.now() - startTime) / 1000);
    try {
      if (isAuthenticated) {
        await submitResponse({ surveyId: id!, data: { answers, duration } });
      } else {
        const r = await fetch(`${BASE}/api/public/surveys/${id}/responses`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ answers, duration }),
        });
        if (!r.ok) throw new Error("Erreur serveur");
      }
      setSubmitted(true);
      toast.success("Reponse enregistree !");
    } catch { toast.error("Erreur lors de l'envoi"); }
  }

  if (publicLoading && !isAuthenticated) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!survey && !publicLoading) return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center max-w-sm">
        <WifiOff className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-40" />
        <h2 className="text-xl font-bold text-foreground mb-2">Enquete introuvable</h2>
        <p className="text-muted-foreground text-sm">Cette enquete n'existe pas ou n'est plus disponible.</p>
      </div>
    </div>
  );

  if (submitted) return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-emerald-50 flex items-center justify-center px-4">
      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center max-w-sm">
        <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-10 h-10 text-emerald-600" />
        </div>
        <h2 className="text-2xl font-black text-foreground mb-2">Merci !</h2>
        <p className="text-muted-foreground mb-6">Votre reponse a bien ete enregistree.</p>
        {isAuthenticated ? (
          <Button onClick={() => navigate("/my-missions")}>Retour aux missions</Button>
        ) : (
          <p className="text-xs text-muted-foreground">Vous pouvez fermer cette fenetre.</p>
        )}
      </motion.div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5 flex flex-col">
      <div className="bg-card border-b border-border px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center">
              <Globe className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-sm text-foreground truncate max-w-[200px]">{survey?.title}</span>
          </div>
          <div className="flex items-center gap-2">
            {!isAuthenticated && (
              <Badge variant="outline" className="text-xs gap-1">
                <Globe className="w-3 h-3" /> Acces public
              </Badge>
            )}
            <Badge variant="secondary" className="text-xs">{currentIdx + 1} / {questions.length}</Badge>
          </div>
        </div>
        <div className="max-w-2xl mx-auto mt-3">
          <Progress value={progress} className="h-1.5" />
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-2xl">
          <AnimatePresence mode="wait">
            {current && (
              <motion.div
                key={current.id}
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.25 }}
              >
                <Card className="shadow-lg border-border/50">
                  <CardHeader>
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="secondary" className="text-xs">{currentIdx + 1}</Badge>
                      {current.required && <Badge className="text-xs bg-destructive/10 text-destructive">Requis</Badge>}
                    </div>
                    <CardTitle className="text-lg font-bold text-foreground">{current.title}</CardTitle>
                    {current.description && <p className="text-sm text-muted-foreground">{current.description}</p>}
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {current.type === "text" && (
                      <Textarea value={answers[current.id] ?? ""} onChange={e => setAnswer(current.id, e.target.value)} placeholder="Votre reponse..." rows={4} />
                    )}
                    {current.type === "number" && (
                      <Input type="number" value={answers[current.id] ?? ""} onChange={e => setAnswer(current.id, e.target.value)} placeholder="0" />
                    )}
                    {current.type === "datetime" && (
                      <Input type="datetime-local" value={answers[current.id] ?? ""} onChange={e => setAnswer(current.id, e.target.value)} />
                    )}
                    {(current.type === "single_choice" || current.type === "radio") && (
                      <RadioGroup value={answers[current.id] ?? ""} onValueChange={v => setAnswer(current.id, v)} className="space-y-2">
                        {(current.options ?? ["Option 1", "Option 2"]).map((opt: string) => (
                          <div key={opt} className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-muted/50 cursor-pointer">
                            <RadioGroupItem value={opt} id={`${current.id}-${opt}`} />
                            <Label htmlFor={`${current.id}-${opt}`} className="cursor-pointer">{opt}</Label>
                          </div>
                        ))}
                      </RadioGroup>
                    )}
                    {(current.type === "multiple_choice" || current.type === "checkbox") && (
                      <div className="space-y-2">
                        {(current.options ?? ["Option 1", "Option 2"]).map((opt: string) => (
                          <div key={opt} className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-muted/50 cursor-pointer">
                            <Checkbox
                              id={`${current.id}-${opt}`}
                              checked={(answers[current.id] ?? []).includes(opt)}
                              onCheckedChange={c => handleCheckbox(current.id, opt, !!c)}
                            />
                            <Label htmlFor={`${current.id}-${opt}`} className="cursor-pointer">{opt}</Label>
                          </div>
                        ))}
                      </div>
                    )}
                    {(current.type === "scale" || current.type === "rating") && (
                      <div className="space-y-3">
                        <Slider min={1} max={5} step={1} value={[answers[current.id] ?? 3]} onValueChange={([v]) => setAnswer(current.id, v)} className="w-full" />
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>1 - Tres mauvais</span><span>5 - Excellent</span>
                        </div>
                        <p className="text-center text-2xl font-black text-primary">{answers[current.id] ?? 3} / 5</p>
                      </div>
                    )}
                    {current.type === "nps" && (
                      <div className="space-y-3">
                        <div className="flex gap-1 flex-wrap justify-center">
                          {Array.from({ length: 11 }, (_, i) => (
                            <button key={i} onClick={() => setAnswer(current.id, i)}
                              className={`w-10 h-10 rounded-lg text-sm font-bold transition-all ${answers[current.id] === i ? "bg-primary text-white shadow-md" : "bg-muted hover:bg-primary/10 text-foreground"}`}>
                              {i}
                            </button>
                          ))}
                        </div>
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>0 - Pas du tout probable</span><span>10 - Tres probable</span>
                        </div>
                      </div>
                    )}
                    {(current.type === "geolocation" || current.type === "gps") && (
                      <div className="p-4 bg-primary/5 rounded-lg text-center">
                        <MapPin className="w-8 h-8 text-primary mx-auto mb-2" />
                        <p className="text-sm text-muted-foreground mb-3">Capturer la position GPS</p>
                        <Button variant="outline" size="sm" onClick={() => {
                          navigator.geolocation?.getCurrentPosition(pos => {
                            setAnswer(current.id, { lat: pos.coords.latitude, lng: pos.coords.longitude });
                            toast.success("Position GPS capturee !");
                          }, () => toast.error("Impossible d'obtenir la position"));
                        }}>
                          <MapPin className="w-4 h-4 mr-2" />
                          {answers[current.id] ? `${answers[current.id].lat?.toFixed(4)}, ${answers[current.id].lng?.toFixed(4)}` : "Capturer GPS"}
                        </Button>
                      </div>
                    )}
                    {current.type === "photo" && (
                      <div className="p-4 bg-muted/30 rounded-lg text-center">
                        <input type="file" accept="image/*" capture="environment"
                          onChange={e => {
                            const file = e.target.files?.[0];
                            if (file) { setAnswer(current.id, file.name); toast.success("Photo capturee !"); }
                          }}
                          className="hidden" id={`photo-${current.id}`} />
                        <Label htmlFor={`photo-${current.id}`} className="cursor-pointer">
                          <Button variant="outline" size="sm" asChild>
                            <span>{answers[current.id] ? `Photo: ${answers[current.id]}` : "Prendre une photo"}</span>
                          </Button>
                        </Label>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center justify-between mt-6">
            <Button variant="outline" onClick={() => setCurrentIdx(i => Math.max(0, i - 1))} disabled={currentIdx === 0} className="gap-2">
              <ArrowLeft className="w-4 h-4" /> Precedent
            </Button>
            {currentIdx < questions.length - 1 ? (
              <Button onClick={() => setCurrentIdx(i => i + 1)} className="gap-2">
                Suivant <ArrowRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button onClick={handleSubmit} disabled={submitting} className="gap-2 bg-emerald-600 hover:bg-emerald-700" data-testid="button-submit-response">
                <Send className="w-4 h-4" />
                {submitting ? "Envoi..." : "Soumettre"}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
