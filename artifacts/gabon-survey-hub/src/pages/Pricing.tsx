import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Globe, CheckCircle2, ArrowLeft, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";

const PLANS = [
  {
    name: "Essai", price: "Gratuit", period: "14 jours", highlight: false,
    features: ["1 enquete", "100 reponses max", "1 utilisateur", "Acces offline PWA", "Support email"],
    notIncluded: ["Export CSV/Excel", "Geolocalisation avancee", "Multi-equipes", "API access"],
  },
  {
    name: "Pro", price: "49 000 FCFA", period: "par mois", highlight: true,
    features: ["20 enquetes", "5 000 reponses/mois", "5 utilisateurs", "Export CSV/Excel", "Geolocalisation", "Logique conditionnelle", "Tableaux de bord avances", "Support prioritaire"],
    notIncluded: ["Multi-agences", "API access", "Deploiement on-premise"],
  },
  {
    name: "Business", price: "149 000 FCFA", period: "par mois", highlight: false,
    features: ["100 enquetes", "50 000 reponses/mois", "25 utilisateurs", "Hierarchie complete (4 niveaux)", "API access", "Export PDF/Excel/CSV", "Tableau de bord en temps reel", "Audit log complet", "Support dedie"],
    notIncluded: ["Deploiement on-premise"],
  },
  {
    name: "Enterprise", price: "Sur devis", period: "contrat annuel", highlight: false,
    features: ["Enquetes illimitees", "Reponses illimitees", "Utilisateurs illimites", "Deploiement on-premise ou cloud prive", "Integrations personnalisees", "SLA garanti 99.9%", "Manager de compte dedie", "Formation de l'equipe", "Support 24/7"],
    notIncluded: [],
  },
];

const FAQS = [
  { q: "Puis-je utiliser l'application sans connexion Internet ?", a: "Oui. GabonSurveyHub est une PWA (Progressive Web App). Vos enqueteurs peuvent collecter des donnees sans connexion. Les reponses sont stockees localement et synchronisees automatiquement des que la connexion est retablie." },
  { q: "Comment fonctionne la hierarchie des equipes ?", a: "GabonSurveyHub supporte 4 niveaux : Proprietaire (acces total), Admin Agence (gere ses equipes), Chef d'Equipe (supervise ses enqueteurs), Enqueteur (collecte uniquement). Chaque niveau a des permissions precises." },
  { q: "Les donnees sont-elles securisees ?", a: "Toutes les communications sont chiffrees avec TLS 1.3. Les donnees sont stockees sur des serveurs securises avec sauvegarde automatique. Nous respectons les normes internationales de protection des donnees." },
  { q: "Peut-on tester avant de s'abonner ?", a: "Oui, le plan Essai est entierement gratuit pendant 14 jours, sans carte bancaire requise. Vous avez acces a toutes les fonctionnalites de base pour evaluer la plateforme." },
];

export default function Pricing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="bg-white/90 backdrop-blur-md border-b border-border/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Globe className="w-4 h-4 text-white" />
            </div>
            <span className="font-black text-foreground">GabonSurveyHub</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/login"><Button variant="ghost" size="sm">Connexion</Button></Link>
            <Link href="/register"><Button size="sm">Commencer gratuitement</Button></Link>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-16">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-14">
          <Badge variant="secondary" className="mb-4">Tarification transparente</Badge>
          <h1 className="text-4xl md:text-6xl font-black text-foreground mb-4">Plans adaptes a vos besoins</h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">Tous les plans incluent l'acces offline PWA, le constructeur d'enquetes drag-and-drop et la synchronisation automatique.</p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
          {PLANS.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className={`h-full relative overflow-hidden ${plan.highlight ? "border-primary shadow-2xl shadow-primary/20 ring-2 ring-primary" : "border-border"}`}>
                {plan.highlight && <div className="absolute top-0 left-0 right-0 h-1 bg-accent" />}
                {plan.highlight && <div className="absolute top-3 right-3"><Badge className="bg-accent text-accent-foreground text-xs">Populaire</Badge></div>}
                <CardContent className="p-6 flex flex-col h-full">
                  <div className="mb-4">
                    <p className="font-black text-xl text-foreground">{plan.name}</p>
                    <p className={`text-2xl font-black mt-1 ${plan.highlight ? "text-primary" : "text-foreground"}`}>{plan.price}</p>
                    <p className="text-xs text-muted-foreground">{plan.period}</p>
                  </div>

                  <div className="flex-1 space-y-1 mb-5">
                    {plan.features.map(f => (
                      <div key={f} className="flex items-start gap-2 text-sm">
                        <CheckCircle2 className={`w-4 h-4 flex-shrink-0 mt-0.5 ${plan.highlight ? "text-primary" : "text-emerald-600"}`} />
                        <span className="text-foreground">{f}</span>
                      </div>
                    ))}
                    {plan.notIncluded.map(f => (
                      <div key={f} className="flex items-start gap-2 text-sm opacity-40">
                        <div className="w-4 h-4 flex-shrink-0 mt-0.5 flex items-center justify-center"><div className="w-3 h-0.5 bg-muted-foreground" /></div>
                        <span className="text-muted-foreground">{f}</span>
                      </div>
                    ))}
                  </div>

                  <Link href="/register">
                    <Button className="w-full" variant={plan.highlight ? "default" : "outline"} data-testid={`button-plan-${plan.name.toLowerCase()}`}>
                      {plan.name === "Enterprise" ? "Nous contacter" : "Commencer"}
                      <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl font-black text-foreground text-center mb-8">Questions frequentes</h2>
          <div className="space-y-4">
            {FAQS.map((faq, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
              >
                <Card className="border-border/50">
                  <CardContent className="p-5">
                    <p className="font-bold text-foreground mb-2">{faq.q}</p>
                    <p className="text-sm text-muted-foreground leading-relaxed">{faq.a}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
