import { useLocation } from "wouter";
import AppLayout from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCreateSurvey, useCreateQuestion } from "@workspace/api-client-react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import {
  Heart, Users, GraduationCap, ShoppingCart,
  Building2, ClipboardList, ArrowRight, Loader2
} from "lucide-react";
import { useState } from "react";

const TEMPLATES = [
  {
    id: "satisfaction",
    icon: Heart,
    color: "bg-rose-100 text-rose-600",
    badge: "Sante",
    title: "Enquete de satisfaction patient",
    description: "Evaluez la qualite des soins et la satisfaction des patients dans les centres de sante.",
    questions: [
      { title: "Comment evaluez-vous la qualite de l'accueil ?", type: "scale", required: true },
      { title: "Avez-vous ete pris en charge rapidement ?", type: "single_choice", options: ["Oui, immediatement", "Apres une courte attente", "Longue attente"], required: true },
      { title: "Le personnel etait-il courtois et professionnel ?", type: "scale", required: true },
      { title: "Recommanderiez-vous ce centre de sante ?", type: "nps", required: true },
      { title: "Vos commentaires ou suggestions", type: "text", required: false },
    ],
  },
  {
    id: "recensement",
    icon: Users,
    color: "bg-blue-100 text-blue-600",
    badge: "Population",
    title: "Recensement menage",
    description: "Collectez les donnees socio-demographiques des menages pour les statistiques nationales.",
    questions: [
      { title: "Nombre de personnes dans le menage", type: "number", required: true },
      { title: "Type de logement", type: "single_choice", options: ["Maison individuelle", "Appartement", "Maison partagee", "Autre"], required: true },
      { title: "Acces a l'eau potable", type: "single_choice", options: ["Oui, robinet", "Oui, puits", "Non"], required: true },
      { title: "Acces a l'electricite", type: "single_choice", options: ["Reseau SEEG", "Panneau solaire", "Groupe electrogene", "Aucun"], required: true },
      { title: "Localisation GPS du menage", type: "geolocation", required: true },
    ],
  },
  {
    id: "evaluation_scolaire",
    icon: GraduationCap,
    color: "bg-amber-100 text-amber-600",
    badge: "Education",
    title: "Evaluation etablissement scolaire",
    description: "Auditez les conditions d'enseignement et les infrastructures des ecoles.",
    questions: [
      { title: "Nombre d'eleves inscrits cette annee", type: "number", required: true },
      { title: "Nombre d'enseignants qualifies", type: "number", required: true },
      { title: "Etat des infrastructures", type: "scale", required: true },
      { title: "Equipements disponibles", type: "multiple_choice", options: ["Electricite", "Eau courante", "Toilettes", "Tableau noir", "Manuels scolaires", "Connexion internet"], required: true },
      { title: "Principaux defis rencontres", type: "text", required: false },
      { title: "Localisation de l'etablissement", type: "geolocation", required: true },
    ],
  },
  {
    id: "nutrition",
    icon: ShoppingCart,
    color: "bg-emerald-100 text-emerald-600",
    badge: "Nutrition",
    title: "Suivi nutritionnel enfants",
    description: "Suivez l'etat nutritionnel des enfants de moins de 5 ans dans les communautes.",
    questions: [
      { title: "Age de l'enfant (mois)", type: "number", required: true },
      { title: "Poids de l'enfant (kg)", type: "number", required: true },
      { title: "Taille de l'enfant (cm)", type: "number", required: true },
      { title: "L'enfant est-il allaite ?", type: "single_choice", options: ["Oui, exclusivement", "Oui, partiel", "Non"], required: true },
      { title: "Signes de malnutrition observes", type: "multiple_choice", options: ["Amaigrissement visible", "Oedeme des membres", "Cheveux decolores", "Peau seche", "Aucun"], required: true },
      { title: "Localisation GPS", type: "geolocation", required: false },
    ],
  },
  {
    id: "infrastructure",
    icon: Building2,
    color: "bg-purple-100 text-purple-600",
    badge: "Infrastructures",
    title: "Audit infrastructure routiere",
    description: "Evaluez l'etat des routes et infrastructures de transport dans les zones rurales.",
    questions: [
      { title: "Type de route", type: "single_choice", options: ["Bitumee", "Laterite", "Piste", "Chemin"], required: true },
      { title: "Etat general de la route (1=Mauvais, 5=Excellent)", type: "scale", required: true },
      { title: "Presence de nid-de-poule", type: "single_choice", options: ["Aucun", "Quelques-uns", "Nombreux", "Impraticable"], required: true },
      { title: "Problemes observes", type: "multiple_choice", options: ["Erosion", "Inondations", "Absence de signalisation", "Pont deteriore", "Vegetation envahissante"], required: false },
      { title: "Photo de l'etat de la route", type: "photo", required: false },
      { title: "Localisation GPS du troncon", type: "geolocation", required: true },
    ],
  },
  {
    id: "projet",
    icon: ClipboardList,
    color: "bg-slate-100 text-slate-600",
    badge: "Evaluation",
    title: "Evaluation de projet ONG",
    description: "Mesurez l'impact et la satisfaction des beneficiaires de votre projet.",
    questions: [
      { title: "Avez-vous beneficie du projet ?", type: "single_choice", options: ["Oui, directement", "Oui, indirectement", "Non"], required: true },
      { title: "Quel aspect du projet vous a le plus aide ?", type: "multiple_choice", options: ["Formation", "Materiel fourni", "Aide financiere", "Accompagnement technique", "Acces aux marches"], required: true },
      { title: "Notez l'efficacite globale du projet", type: "nps", required: true },
      { title: "Le projet a-t-il repondu a vos attentes ?", type: "scale", required: true },
      { title: "Suggestions pour ameliorer le projet", type: "text", required: false },
    ],
  },
];

export default function SurveyTemplates() {
  const [, navigate] = useLocation();
  const { mutateAsync: createSurvey } = useCreateSurvey();
  const { mutateAsync: createQuestion } = useCreateQuestion();
  const [loading, setLoading] = useState<string | null>(null);

  async function useTemplate(template: typeof TEMPLATES[0]) {
    setLoading(template.id);
    try {
      const survey = await createSurvey({
        data: {
          title: template.title,
          description: template.description,
          geofencingEnabled: false,
          fraudDetectionEnabled: false,
        },
      }) as any;

      for (let i = 0; i < template.questions.length; i++) {
        const q = template.questions[i];
        await createQuestion({
          surveyId: survey.id,
          data: {
            title: q.title,
            type: q.type as any,
            required: q.required,
            orderIndex: i,
            options: (q as any).options ?? [],
            description: "",
          },
        });
      }

      toast.success("Enquete cree depuis le modele !");
      navigate(`/surveys/${survey.id}/builder`);
    } catch {
      toast.error("Erreur lors de la creation");
    } finally {
      setLoading(null);
    }
  }

  return (
    <AppLayout>
      <div className="p-6 space-y-6 max-w-5xl mx-auto">
        <div>
          <h1 className="text-2xl font-black text-foreground">Modeles d'enquetes</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Demarrez rapidement avec un modele pre-configure. Personnalisez-le ensuite selon vos besoins.
          </p>
        </div>

        <motion.div
          initial="hidden"
          animate="visible"
          variants={{ visible: { transition: { staggerChildren: 0.07 } } }}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {TEMPLATES.map(t => (
            <motion.div
              key={t.id}
              variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
            >
              <Card className="h-full border-border/50 hover:border-primary/30 hover:shadow-md transition-all duration-200 group flex flex-col">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${t.color}`}>
                      <t.icon className="w-5 h-5" />
                    </div>
                    <Badge variant="secondary" className="text-xs">{t.badge}</Badge>
                  </div>
                  <CardTitle className="text-base font-bold leading-snug">{t.title}</CardTitle>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col gap-4">
                  <p className="text-sm text-muted-foreground leading-relaxed">{t.description}</p>
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                      {t.questions.length} questions incluses
                    </p>
                    {t.questions.slice(0, 3).map((q, i) => (
                      <p key={i} className="text-xs text-muted-foreground flex items-center gap-1.5 truncate">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary/40 flex-shrink-0" />
                        {q.title}
                      </p>
                    ))}
                    {t.questions.length > 3 && (
                      <p className="text-xs text-muted-foreground pl-3">+{t.questions.length - 3} autres questions...</p>
                    )}
                  </div>
                  <Button
                    className="w-full mt-auto gap-2"
                    onClick={() => useTemplate(t)}
                    disabled={loading === t.id}
                    data-testid={`button-use-template-${t.id}`}
                  >
                    {loading === t.id ? (
                      <><Loader2 className="w-4 h-4 animate-spin" /> Creation...</>
                    ) : (
                      <>Utiliser ce modele <ArrowRight className="w-4 h-4" /></>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </AppLayout>
  );
}
