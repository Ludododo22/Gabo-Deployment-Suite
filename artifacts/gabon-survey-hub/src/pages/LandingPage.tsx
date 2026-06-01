import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import {
  Globe, Shield, Wifi, BarChart3, Users, CheckCircle2, ArrowRight,
  FileText, MapPin, RefreshCw, Zap, Lock, Building2, ChevronRight,
  Star, Download, Link2, Layout
} from "lucide-react";

const FEATURES = [
  { icon: Wifi, title: "Mode Hors-Ligne PWA", description: "Collectez des donnees sans connexion Internet. Synchronisation automatique a la reconnexion avec detection de conflits." },
  { icon: Users, title: "Hierarchie Multi-Niveaux", description: "Organisez vos equipes : Proprietaire → Admin Agence → Chef Equipe → Enqueteur. Chaque role avec permissions precises." },
  { icon: BarChart3, title: "Tableaux de Bord Temps Reel", description: "Visualisez vos donnees collectees en temps reel. Graphiques, tendances et rapports exportables en CSV." },
  { icon: MapPin, title: "Geolocalisation Integree", description: "Delimitez des zones d'enquete, verifiez la presence des enqueteurs sur le terrain avec geofencing intelligent." },
  { icon: Shield, title: "Securite Gouvernementale", description: "Chiffrement de bout en bout. Certifie pour les institutions gouvernementales et ONG internationales au Gabon." },
  { icon: RefreshCw, title: "Constructeur Drag-and-Drop", description: "Creez des enquetes complexes sans code. 12 types de questions, logique conditionnelle, validation avancee." },
  { icon: Download, title: "Export CSV / Excel", description: "Telechargez vos donnees en un clic au format CSV avec en-tetes, coordonnees GPS et durees de completion." },
  { icon: Link2, title: "Liens de Partage Public", description: "Partagez vos enquetes par lien sans que les repondants aient besoin d'un compte. Ideal pour les enquetes grand public." },
  { icon: Layout, title: "Modeles Pre-configures", description: "Demarrez en 30 secondes avec des modeles professionnels : sante, recensement, education, nutrition, infrastructures." },
];

const PLANS = [
  { name: "Essai", price: "Gratuit", period: "14 jours", color: "bg-muted", features: ["1 enquete", "100 reponses", "1 utilisateur", "Acces offline", "Modeles inclus"], highlight: false },
  { name: "Pro", price: "49 000", period: "FCFA/mois", color: "bg-primary", features: ["20 enquetes", "5 000 reponses", "5 utilisateurs", "Export CSV/Excel", "Geolocalisation", "Liens publics", "Support prioritaire"], highlight: true },
  { name: "Business", price: "149 000", period: "FCFA/mois", color: "bg-card", features: ["100 enquetes", "50 000 reponses", "25 utilisateurs", "Hierarchie complete", "API access", "Support dedie", "Formation incluse"], highlight: false },
  { name: "Enterprise", price: "Sur devis", period: "contrat annuel", color: "bg-card", features: ["Illimite", "Deploiement on-premise", "Integrations personnalisees", "SLA garanti", "Manager dedie", "Formation equipe"], highlight: false },
];

const STATS = [
  { value: "2 400+", label: "Enquetes realisees" },
  { value: "180 000+", label: "Reponses collectees" },
  { value: "98.7%", label: "Disponibilite" },
  { value: "45+", label: "Organisations clientes" },
];

const CLIENTS = ["Ministere de la Sante", "UNDP Gabon", "Banque Mondiale", "Institut National de la Statistique", "UNICEF Gabon"];

const TESTIMONIALS = [
  {
    name: "Dr. Marie Obame",
    role: "Directrice de la Sante Publique",
    org: "Ministere de la Sante, Gabon",
    avatar: "MO",
    color: "bg-blue-100 text-blue-700",
    text: "GabonSurveyHub a transforme nos enquetes epidemiologiques. Nous collectons des donnees fiables meme dans les zones rurales sans connexion. Le gain de temps est considerable.",
    stars: 5,
  },
  {
    name: "Jean-Paul Ndong",
    role: "Charge de Programme",
    org: "UNDP Gabon",
    avatar: "JN",
    color: "bg-emerald-100 text-emerald-700",
    text: "La plateforme est exceptionnelle pour nos evaluations terrain. Les fonctionnalites de geolocalisation et d'export CSV simplifient enormement notre travail d'analyse.",
    stars: 5,
  },
  {
    name: "Sylvie Moussavou",
    role: "Responsable Suivi-Evaluation",
    org: "Banque Mondiale - Gabon",
    avatar: "SM",
    color: "bg-purple-100 text-purple-700",
    text: "Nous utilisons GabonSurveyHub pour nos enquetes de satisfaction aupres des beneficiaires. L'interface est intuitive et les rapports sont d'une qualite professionnelle.",
    stars: 5,
  },
];

const fadeUp = { initial: { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5 } };
const staggerContainer = { animate: { transition: { staggerChildren: 0.1 } } };

const HERO_IMG = "https://images.unsplash.com/photo-1531482615713-2afd69097998?w=900&q=80";
const DASHBOARD_IMG = "https://media.istockphoto.com/id/1483163983/photo/analyst-team-colleague-discuss-financial-data-on-digital-dashboard-enthusiastic.jpg?s=612x612&w=0&k=20&c=612_byPRQMX21CyxrlnND5BoDAe3Rq1mjb2p6C6mvxw=";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background font-sans">
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-border/50 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center">
              <Globe className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-foreground text-lg tracking-tight">GabonSurveyHub</span>
              <Badge variant="secondary" className="ml-2 text-xs py-0">Beta</Badge>
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            {[
              { label: "Fonctionnalites", href: "#fonctionnalites" },
              { label: "Tarifs", href: "#tarifs" },
              { label: "Temoignages", href: "#temoignages" },
            ].map(item => (
              <a key={item.label} href={item.href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">{item.label}</a>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm" data-testid="button-login">Connexion</Button>
            </Link>
            <Link href="/register">
              <Button size="sm" className="bg-primary hover:bg-primary/90" data-testid="button-register">Commencer gratuitement</Button>
            </Link>
          </div>
        </div>
      </header>

      <section className="pt-28 pb-0 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-accent/5" />
        <div className="absolute top-20 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent/10 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center pb-16">
            <div>
              <motion.div {...fadeUp} className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-1.5 text-sm font-medium mb-6 border border-primary/20">
                <Zap className="w-3.5 h-3.5" />
                Plateforme N°1 de collecte de donnees au Gabon
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="text-4xl md:text-6xl font-black text-foreground leading-tight mb-6 tracking-tight"
              >
                Collectez des
                <span className="text-primary block">donnees terrain</span>
                <span className="text-accent">sans limite</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="text-lg text-muted-foreground mb-8 leading-relaxed"
              >
                GabonSurveyHub est la plateforme SaaS professionnelle pour gouvernements, ONG et entreprises qui veulent collecter des donnees fiables en milieu rural et urbain, meme sans connexion Internet.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="flex flex-col sm:flex-row items-start gap-4"
              >
                <Link href="/register">
                  <Button size="lg" className="bg-primary hover:bg-primary/90 h-12 px-8 text-base font-semibold shadow-lg" data-testid="button-cta-register">
                    Essayer gratuitement — 14 jours
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                <Link href="/pricing">
                  <Button variant="outline" size="lg" className="h-12 px-8 text-base" data-testid="button-see-pricing">
                    Voir les tarifs
                  </Button>
                </Link>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="flex items-center gap-4 mt-6"
              >
                <p className="text-xs text-muted-foreground">Aucune carte bancaire requise · Annulation a tout moment</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="flex items-center gap-3 mt-6 pt-6 border-t border-border/50"
              >
                {["Offline PWA", "Export CSV", "GPS integre", "12 types de questions"].map(tag => (
                  <Badge key={tag} variant="secondary" className="text-xs gap-1">
                    <CheckCircle2 className="w-3 h-3 text-primary" /> {tag}
                  </Badge>
                ))}
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="relative hidden lg:block"
            >
              <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-border/30">
                <img
                  src={HERO_IMG}
                  alt="Enqueteurs terrain collectant des donnees avec tablettes"
                  className="w-full h-80 object-cover"
                  loading="eager"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/60 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="bg-white/95 backdrop-blur rounded-xl p-3 shadow-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-foreground">12 reponses synchronisees</p>
                        <p className="text-xs text-muted-foreground">Zone rurale · Offline → Online</p>
                      </div>
                      <Badge className="text-xs bg-emerald-100 text-emerald-700">Sync</Badge>
                    </div>
                  </div>
                </div>
              </div>

              <div className="absolute -top-4 -right-4 bg-primary text-white rounded-xl p-3 shadow-xl">
                <p className="text-2xl font-black">180K+</p>
                <p className="text-xs text-primary-foreground/80">Reponses</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-10 bg-primary">
        <div className="max-w-7xl mx-auto px-4">
          <p className="text-center text-primary-foreground/60 text-sm uppercase tracking-widest mb-6">Fait confiance par</p>
          <div className="flex flex-wrap justify-center items-center gap-8">
            {CLIENTS.map(c => (
              <div key={c} className="flex items-center gap-2 text-primary-foreground/80 font-medium text-sm">
                <Building2 className="w-4 h-4" />
                {c}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-background">
        <div className="max-w-7xl mx-auto px-4">
          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="grid grid-cols-2 md:grid-cols-4 gap-8"
          >
            {STATS.map(stat => (
              <motion.div key={stat.label} variants={fadeUp} className="text-center">
                <p className="text-4xl md:text-5xl font-black text-primary mb-1">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section id="fonctionnalites" className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <Badge variant="secondary" className="mb-4">Fonctionnalites</Badge>
            <h2 className="text-3xl md:text-5xl font-black text-foreground mb-4">Tout ce dont vous avez besoin</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">Une suite complete d'outils pour la collecte, gestion et analyse de donnees de terrain.</p>
          </motion.div>
          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {FEATURES.map(f => (
              <motion.div key={f.title} variants={fadeUp}>
                <Card className="h-full border-border/50 hover:border-primary/30 hover:shadow-md transition-all duration-200 group">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                      <f.icon className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="font-bold text-foreground mb-2">{f.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{f.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="py-20 bg-background">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <Badge variant="secondary" className="mb-4">Tableaux de bord</Badge>
              <h2 className="text-3xl md:text-4xl font-black text-foreground mb-4">Analysez vos donnees en temps reel</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Visualisez les tendances, identifiez les zones a fort volume de collecte et exportez vos rapports directement depuis le tableau de bord.
              </p>
              <ul className="space-y-3">
                {["Graphiques de tendances interactifs", "Carte de distribution geographique", "Export CSV en un clic", "Analyse par question et par type"].map(item => (
                  <li key={item} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link href="/register">
                <Button className="mt-8 gap-2">
                  Voir la demonstration <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="relative">
              <div className="rounded-2xl overflow-hidden shadow-xl border border-border/30">
                <img
                  src={DASHBOARD_IMG}
                  alt="Equipe analysant tableau de bord de donnees"
                  className="w-full h-72 object-cover"
                  loading="lazy"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section id="temoignages" className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <Badge variant="secondary" className="mb-4">Temoignages</Badge>
            <h2 className="text-3xl md:text-5xl font-black text-foreground mb-4">Ils nous font confiance</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">Discover what our clients say about GabonSurveyHub.</p>
          </motion.div>
          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="grid md:grid-cols-3 gap-6"
          >
            {TESTIMONIALS.map(t => (
              <motion.div key={t.name} variants={fadeUp}>
                <Card className="h-full border-border/50 hover:shadow-md transition-all duration-200">
                  <CardContent className="p-6">
                    <div className="flex gap-0.5 mb-4">
                      {Array.from({ length: t.stars }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed mb-5 italic">"{t.text}"</p>
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 ${t.color}`}>
                        {t.avatar}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-foreground">{t.name}</p>
                        <p className="text-xs text-muted-foreground">{t.role}</p>
                        <p className="text-xs text-primary font-medium">{t.org}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section id="tarifs" className="py-20 bg-background">
        <div className="max-w-7xl mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <Badge variant="secondary" className="mb-4">Tarification</Badge>
            <h2 className="text-3xl md:text-5xl font-black text-foreground mb-4">Choisissez votre plan</h2>
            <p className="text-muted-foreground">Tous les plans incluent l'acces offline, la synchronisation et le constructeur d'enquetes.</p>
          </motion.div>
          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 items-start"
          >
            {PLANS.map(plan => (
              <motion.div key={plan.name} variants={fadeUp}>
                <Card className={`h-full ${plan.highlight ? "border-primary shadow-xl shadow-primary/20 ring-2 ring-primary" : "border-border"} relative overflow-hidden`}>
                  {plan.highlight && <div className="absolute top-0 left-0 right-0 h-1 bg-accent" />}
                  {plan.highlight && (
                    <div className="absolute top-3 right-3">
                      <Badge className="bg-accent text-accent-foreground text-xs">Recommande</Badge>
                    </div>
                  )}
                  <CardContent className="p-6">
                    <p className="font-bold text-lg mb-1 text-foreground">{plan.name}</p>
                    <div className="flex items-baseline gap-1 mb-1">
                      <span className={`text-3xl font-black ${plan.highlight ? "text-primary" : "text-foreground"}`}>{plan.price}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mb-5">{plan.period}</p>
                    <ul className="space-y-2 mb-6">
                      {plan.features.map(f => (
                        <li key={f} className="flex items-center gap-2 text-sm text-muted-foreground">
                          <CheckCircle2 className={`w-4 h-4 flex-shrink-0 ${plan.highlight ? "text-primary" : "text-muted-foreground"}`} />
                          {f}
                        </li>
                      ))}
                    </ul>
                    <Link href="/register">
                      <Button className="w-full" variant={plan.highlight ? "default" : "outline"} data-testid={`button-plan-${plan.name.toLowerCase()}`}>
                        Commencer
                        <ChevronRight className="w-4 h-4 ml-1" />
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="py-20 bg-primary text-primary-foreground">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="text-3xl md:text-5xl font-black mb-4">Pret a transformer votre collecte de donnees ?</h2>
            <p className="text-primary-foreground/70 mb-8 text-lg">Rejoignez +45 organisations qui font confiance a GabonSurveyHub pour leurs enquetes terrain.</p>
            <Link href="/register">
              <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground h-12 px-8 text-base font-semibold" data-testid="button-final-cta">
                Commencer gratuitement — 14 jours
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      <footer className="py-10 bg-foreground text-foreground-foreground">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-primary rounded flex items-center justify-center">
              <Globe className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-white">GabonSurveyHub</span>
            <Badge variant="secondary" className="text-xs">2025</Badge>
          </div>
          <p className="text-xs text-muted-foreground">La plateforme de collecte de donnees terrain au Gabon.</p>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <a href="#" className="hover:text-white transition-colors">Confidentialite</a>
            <a href="#" className="hover:text-white transition-colors">Conditions</a>
            <a href="#" className="hover:text-white transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
