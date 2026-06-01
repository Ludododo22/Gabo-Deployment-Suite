import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { SURVEY_TEMPLATES, TEMPLATE_CATEGORIES, isTemplateAvailable, type SurveyTemplate, type PackTier } from "@/lib/surveyTemplates";
import { PACK_COLORS, PACK_LABELS } from "@/lib/packFeatures";
import { FileText, Clock, Lock, CheckCircle2, ChevronRight, LayoutTemplate } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

const CATEGORY_ICONS: Record<string, string> = {
  sante: "H",
  education: "E",
  agriculture: "A",
  commerce: "C",
  social: "S",
  gouvernance: "G",
};

const CATEGORY_COLORS: Record<string, string> = {
  sante: "bg-red-100 text-red-700",
  education: "bg-blue-100 text-blue-700",
  agriculture: "bg-green-100 text-green-700",
  commerce: "bg-amber-100 text-amber-700",
  social: "bg-purple-100 text-purple-700",
  gouvernance: "bg-slate-100 text-slate-700",
};

const QUESTION_TYPE_LABELS: Record<string, string> = {
  single_choice: "Choix unique",
  multiple_choice: "Choix multiple",
  text: "Texte libre",
  number: "Numerique",
  scale: "Echelle",
  nps: "NPS",
  date: "Date",
  datetime: "Date / Heure",
  geolocation: "Geolocalisation GPS",
  photo: "Photo",
  signature: "Signature",
  matrix: "Matrice",
  ranking: "Classement",
  audio: "Audio",
};

interface TemplateGalleryProps {
  userPack: PackTier;
  onUseTemplate: (template: SurveyTemplate) => void;
  loading?: boolean;
}

export default function TemplateGallery({ userPack, onUseTemplate, loading }: TemplateGalleryProps) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [preview, setPreview] = useState<SurveyTemplate | null>(null);

  const filtered = SURVEY_TEMPLATES.filter(t =>
    activeCategory === "all" || t.category === activeCategory
  );

  const available = filtered.filter(t => isTemplateAvailable(t.minPack, userPack));
  const locked = filtered.filter(t => !isTemplateAvailable(t.minPack, userPack));

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2 flex-wrap">
        {TEMPLATE_CATEGORIES.map(cat => (
          <Button
            key={cat.id}
            size="sm"
            variant={activeCategory === cat.id ? "default" : "outline"}
            onClick={() => setActiveCategory(cat.id)}
            className="text-xs h-8"
          >
            {cat.label}
          </Button>
        ))}
      </div>

      {available.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Inclus dans votre plan — {available.length} modele(s)
          </p>
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {available.map(template => (
              <motion.div key={template.id} variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } }}>
                <TemplateCard
                  template={template}
                  userPack={userPack}
                  available
                  onPreview={() => setPreview(template)}
                  onUse={() => onUseTemplate(template)}
                  loading={loading}
                />
              </motion.div>
            ))}
          </motion.div>
        </div>
      )}

      {locked.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Necessite une mise a niveau — {locked.length} modele(s) verrouille(s)
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {locked.map(template => (
              <TemplateCard
                key={template.id}
                template={template}
                userPack={userPack}
                available={false}
                onPreview={() => setPreview(template)}
                onUse={() => {}}
                loading={false}
              />
            ))}
          </div>
        </div>
      )}

      <Dialog open={!!preview} onOpenChange={v => { if (!v) setPreview(null); }}>
        <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
          {preview && (
            <>
              <DialogHeader>
                <div className="flex items-start gap-3">
                  <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold flex-shrink-0", CATEGORY_COLORS[preview.category] ?? "bg-muted")}>
                    {CATEGORY_ICONS[preview.category] ?? "?"}
                  </div>
                  <div>
                    <DialogTitle className="text-left leading-tight">{preview.title}</DialogTitle>
                    <p className="text-sm text-muted-foreground mt-1">{preview.description}</p>
                  </div>
                </div>
              </DialogHeader>

              <div className="flex items-center gap-3 flex-wrap py-1">
                <Badge className={cn("text-xs border", PACK_COLORS[preview.minPack])}>
                  {preview.minPack === "trial" ? "Gratuit" : `Plan ${PACK_LABELS[preview.minPack]}`}
                </Badge>
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="w-3.5 h-3.5" />{preview.estimatedMinutes} min environ
                </span>
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <FileText className="w-3.5 h-3.5" />{preview.questions.length} questions
                </span>
                {preview.tags.map(tag => (
                  <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
                ))}
              </div>

              <div className="space-y-2">
                <p className="text-sm font-semibold text-foreground">Questions incluses</p>
                {preview.questions.map((q, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg border border-border/30">
                    <div className="w-5 h-5 bg-primary/10 text-primary rounded text-xs flex items-center justify-center font-bold flex-shrink-0 mt-0.5">
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground leading-snug">{q.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="secondary" className="text-xs">
                          {QUESTION_TYPE_LABELS[q.type] ?? q.type}
                        </Badge>
                        {q.required && <span className="text-xs text-muted-foreground">Requis</span>}
                      </div>
                      {q.options && q.options.length > 0 && (
                        <p className="text-xs text-muted-foreground mt-1 truncate">
                          {q.options.slice(0, 3).join(" · ")}{q.options.length > 3 ? ` +${q.options.length - 3}` : ""}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <DialogFooter className="gap-2 pt-2">
                <Button variant="outline" onClick={() => setPreview(null)}>Fermer</Button>
                {isTemplateAvailable(preview.minPack, userPack) ? (
                  <Button
                    onClick={() => { onUseTemplate(preview); setPreview(null); }}
                    disabled={loading}
                    className="gap-2"
                  >
                    <LayoutTemplate className="w-4 h-4" />
                    {loading ? "Creation en cours..." : "Utiliser ce modele"}
                  </Button>
                ) : (
                  <Button variant="outline" disabled className="gap-2 opacity-50">
                    <Lock className="w-4 h-4" />
                    Necessite le plan {PACK_LABELS[preview.minPack]}
                  </Button>
                )}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function TemplateCard({
  template, available, onPreview, onUse, loading,
}: {
  template: SurveyTemplate;
  userPack: PackTier;
  available: boolean;
  onPreview: () => void;
  onUse: () => void;
  loading?: boolean;
}) {
  return (
    <Card className={cn(
      "border-border/50 transition-all duration-200 h-full flex flex-col",
      available ? "hover:shadow-md hover:border-primary/20 cursor-pointer group" : "opacity-60"
    )}>
      <CardContent className="p-5 flex flex-col h-full">
        <div className="flex items-start justify-between mb-3">
          <div className={cn(
            "w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold flex-shrink-0",
            CATEGORY_COLORS[template.category] ?? "bg-muted"
          )}>
            {CATEGORY_ICONS[template.category] ?? "?"}
          </div>
          <div className="flex items-center gap-1.5">
            {!available && <Lock className="w-3.5 h-3.5 text-muted-foreground" />}
            <Badge className={cn("text-xs border", PACK_COLORS[template.minPack])}>
              {template.minPack === "trial" ? "Gratuit" : PACK_LABELS[template.minPack]}
            </Badge>
          </div>
        </div>

        <h3 className="font-bold text-foreground text-sm mb-1 leading-tight">{template.title}</h3>
        <p className="text-xs text-muted-foreground line-clamp-2 mb-3 leading-relaxed">{template.description}</p>

        <div className="flex items-center gap-3 text-xs text-muted-foreground mb-4">
          <span className="flex items-center gap-1">
            <FileText className="w-3 h-3" />
            {template.questions.length} questions
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {template.estimatedMinutes} min
          </span>
        </div>

        <div className="flex gap-2 mt-auto">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 text-xs h-8"
            onClick={onPreview}
          >
            Apercu
          </Button>
          {available ? (
            <Button
              size="sm"
              className="flex-1 text-xs h-8 gap-1"
              onClick={onUse}
              disabled={loading}
            >
              {loading ? "..." : <><CheckCircle2 className="w-3.5 h-3.5" />Utiliser</>}
            </Button>
          ) : (
            <Button
              size="sm"
              variant="outline"
              className="flex-1 text-xs h-8 gap-1 opacity-50"
              disabled
            >
              <Lock className="w-3.5 h-3.5" />
              Verrouille
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
