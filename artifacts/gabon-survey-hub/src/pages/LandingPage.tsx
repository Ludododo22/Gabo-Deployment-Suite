import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import {
  Globe, Wifi, BarChart3, Users, CheckCircle2, ArrowRight,
  MapPin, RefreshCw, Zap, Building2, ChevronRight,
  Star, Download, Link2, Layout, Shield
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
    avatar: "https://i.pravatar.cc/80?img=47",
    color: "bg-blue-100 text-blue-700",
    initials: "MO",
    text: "GabonSurveyHub a transforme nos enquetes epidemiologiques. Nous collectons des donnees fiables meme dans les zones rurales sans connexion. Le gain de temps est considerable.",
    stars: 5,
  },
  {
    name: "Jean-Paul Ndong",
    role: "Charge de Programme",
    org: "UNDP Gabon",
    avatar: "https://i.pravatar.cc/80?img=12",
    color: "bg-emerald-100 text-emerald-700",
    initials: "JN",
    text: "La plateforme est exceptionnelle pour nos evaluations terrain. Les fonctionnalites de geolocalisation et d'export CSV simplifient enormement notre travail d'analyse.",
    stars: 5,
  },
  {
    name: "Sylvie Moussavou",
    role: "Responsable Suivi-Evaluation",
    org: "Banque Mondiale - Gabon",
    avatar: "https://i.pravatar.cc/80?img=32",
    color: "bg-purple-100 text-purple-700",
    initials: "SM",
    text: "Nous utilisons GabonSurveyHub pour nos enquetes de satisfaction aupres des beneficiaires. L'interface est intuitive et les rapports sont d'une qualite professionnelle.",
    stars: 5,
  },
];

const FIELD_PHOTOS = [
  {
    src: "https://images.unsplash.com/photo-1531482615713-2afd69097998?w=600&q=80",
    caption: "Enqueteurs sur le terrain",
    tag: "Zone rurale",
  },
  {
    src: "https://images.unsplash.com/photo-1551434678-e076c223a692?w=600&q=80",
    caption: "Collecte sur tablette",
    tag: "Mode offline",
  },
  {
    src: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&q=80",
    caption: "Analyse des donnees",
    tag: "Temps reel",
  },
];

const fadeUp = { initial: { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5 } };
const staggerContainer = { animate: { transition: { staggerChildren: 0.1 } } };

const HERO_BG = "https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=1920&q=80";
const DASHBOARD_IMG = "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=900&q=80";
const MOBILE_COLLECT_IMG = "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=900&q=80";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background font-sans">
      {/* ── HEADER ─────────────────────────────────────── */}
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

      {/* ── HERO — plein écran avec background image ───── */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        {/* Background image */}
        <div className="absolute inset-0">
          <img
            src={HERO_BG}
            alt="Equipe professionnelle collectant des donnees terrain"
            className="w-full h-full object-cover object-center"
            loading="eager"
          />
          {/* Gradient overlay — heavy on left, lighter on right */}
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900/92 via-slate-900/75 to-slate-900/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent" />
        </div>

        {/* Content */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
          <div className="max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 bg-white/10 backdrop-blur border border-white/20 text-white rounded-full px-4 py-1.5 text-sm font-medium mb-6"
            >
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              Plateforme N°1 de collecte de donnees au Gabon
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="text-4xl md:text-6xl font-black text-white leading-tight mb-6 tracking-tight"
            >
              Collectez des
              <span className="block text-amber-400">donnees terrain</span>
              <span className="text-white/80">sans limite</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-lg text-white/75 mb-8 leading-relaxed max-w-xl"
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
                <Button size="lg" className="bg-primary hover:bg-primary/90 h-12 px-8 text-base font-semibold shadow-xl" data-testid="button-cta-register">
                  Essayer gratuitement — 14 jours
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/pricing">
                <Button variant="outline" size="lg" className="h-12 px-8 text-base border-white/30 text-white hover:bg-white/10 hover:text-white bg-transparent" data-testid="button-see-pricing">
                  Voir les tarifs
                </Button>
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-6"
            >
              <p className="text-xs text-white/50 mb-4">Aucune carte bancaire requise · Annulation a tout moment</p>
              <div className="flex items-center gap-3 flex-wrap">
                {["Offline PWA", "Export CSV", "GPS integre", "12 types de questions"].map(tag => (
                  <Badge key={tag} className="text-xs gap-1 bg-white/10 text-white border-white/20 hover:bg-white/20">
                    <CheckCircle2 className="w-3 h-3 text-amber-400" /> {tag}
                  </Badge>
                ))}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Floating stats card — bottom right */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.6 }}
          className="absolute bottom-10 right-6 lg:right-12 hidden md:grid grid-cols-2 gap-3 z-10"
        >
          {STATS.map(stat => (
            <div key={stat.label} className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl px-5 py-4 text-center min-w-[120px]">
              <p className="text-2xl font-black text-white">{stat.value}</p>
              <p className="text-xs text-white/60 mt-0.5">{stat.label}</p>
            </div>
          ))}
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 z-10"
        >
          <div className="w-5 h-8 border-2 border-white/30 rounded-full flex items-start justify-center p-1">
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="w-1.5 h-1.5 bg-white/60 rounded-full"
            />
          </div>
        </motion.div>
      </section>

      {/* ── CLIENTS BAR ────────────────────────────────── */}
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

      {/* ── EN ACTION — photos terrain ─────────────────── */}
      <section className="py-20 bg-muted/20">
        <div className="max-w-7xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <Badge variant="secondary" className="mb-4">Sur le terrain</Badge>
            <h2 className="text-3xl md:text-4xl font-black text-foreground mb-4">De la collecte a l'analyse</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Des enqueteurs de terrain aux analystes data, GabonSurveyHub accompagne chaque etape de votre processus.
            </p>
          </motion.div>

          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="grid md:grid-cols-3 gap-6"
          >
            {FIELD_PHOTOS.map((photo, i) => (
              <motion.div key={i} variants={fadeUp} className="group relative rounded-2xl overflow-hidden shadow-lg">
                <img
                  src={photo.src}
                  alt={photo.caption}
                  className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <Badge className="mb-2 bg-primary/90 text-white text-xs">{photo.tag}</Badge>
                  <p className="text-white font-semibold">{photo.caption}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── FONCTIONNALITES ────────────────────────────── */}
      <section id="fonctionnalites" className="py-20 bg-background">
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

      {/* ── DASHBOARD ANALYTICS ────────────────────────── */}
      <section className="py-20 bg-muted/30">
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
              <div className="rounded-2xl overflow-hidden shadow-2xl border border-border/30">
                <img
                  src={DASHBOARD_IMG}
                  alt="Tableau de bord d'analyse de donnees"
                  className="w-full h-72 object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-border/20 pointer-events-none" />
              </div>
              {/* Floating badge */}
              <div className="absolute -bottom-4 -left-4 bg-white rounded-xl shadow-xl px-4 py-3 flex items-center gap-3 border border-border/30">
                <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center">
                  <BarChart3 className="w-4 h-4 text-emerald-600" />
                </div>
                <div>
                  <p className="text-xs font-bold text-foreground">+24% reponses</p>
                  <p className="text-xs text-muted-foreground">vs mois precedent</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── COLLECTE MOBILE ────────────────────────────── */}
      <section className="py-20 bg-background">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="relative order-2 lg:order-1">
              <div className="rounded-2xl overflow-hidden shadow-2xl border border-border/30">
                <img
                  src={MOBILE_COLLECT_IMG}
                  alt="Collecte de donnees sur smartphone"
                  className="w-full h-72 object-cover"
                  loading="lazy"
                />
              </div>
              {/* Offline pill */}
              <div className="absolute -top-4 -right-4 bg-slate-900 text-white rounded-xl shadow-xl px-4 py-3 flex items-center gap-2">
                <Wifi className="w-4 h-4 text-amber-400" />
                <div>
                  <p className="text-xs font-bold">Mode Offline</p>
                  <p className="text-xs text-white/60">8 reponses en attente</p>
                </div>
              </div>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="order-1 lg:order-2">
              <Badge variant="secondary" className="mb-4">Mobile-first</Badge>
              <h2 className="text-3xl md:text-4xl font-black text-foreground mb-4">Concu pour le terrain, optimise pour le mobile</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Vos enqueteurs collectent des reponses sur smartphone ou tablette, meme en zone rurale sans 4G. Les donnees sont stockees localement et synchronisees des la reconnexion.
              </p>
              <ul className="space-y-3">
                {["Installation PWA en 2 secondes", "Stockage local IndexedDB fiable", "Sync automatique en arriere-plan", "GPS et photo directement integres"].map(item => (
                  <li key={item} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── TEMOIGNAGES ────────────────────────────────── */}
      <section id="temoignages" className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <Badge variant="secondary" className="mb-4">Temoignages</Badge>
            <h2 className="text-3xl md:text-5xl font-black text-foreground mb-4">Ils nous font confiance</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">Ce que nos clients disent de GabonSurveyHub.</p>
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
                <Card className="h-full border-border/50 hover:shadow-lg transition-all duration-200">
                  <CardContent className="p-6">
                    <div className="flex gap-0.5 mb-4">
                      {Array.from({ length: t.stars }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed mb-5 italic">"{t.text}"</p>
                    <div className="flex items-center gap-3">
                      <img
                        src={t.avatar}
                        alt={t.name}
                        className="w-11 h-11 rounded-full object-cover flex-shrink-0 border-2 border-border/40"
                        loading="lazy"
                        onError={(e) => {
                          const el = e.currentTarget;
                          el.style.display = "none";
                          const next = el.nextElementSibling as HTMLElement | null;
                          if (next) next.style.display = "flex";
                        }}
                      />
                      <div className={`w-11 h-11 rounded-full items-center justify-center font-bold text-sm flex-shrink-0 ${t.color} hidden`}>
                        {t.initials}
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

      {/* ── TARIFS ─────────────────────────────────────── */}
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
                  {plan.highlight && <div className="absolute top-0 left-0 right-0 h-1 bg-amber-400" />}
                  {plan.highlight && (
                    <div className="absolute top-3 right-3">
                      <Badge className="bg-amber-400 text-slate-900 text-xs font-bold">Recommande</Badge>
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

      {/* ── CTA FINAL ──────────────────────────────────── */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=1920&q=80"
            alt="Equipe terrain"
            className="w-full h-full object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-primary/88" />
        </div>
        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="text-3xl md:text-5xl font-black text-white mb-4">Pret a transformer votre collecte de donnees ?</h2>
            <p className="text-white/70 mb-8 text-lg">Rejoignez +45 organisations qui font confiance a GabonSurveyHub pour leurs enquetes terrain.</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register">
                <Button size="lg" className="bg-amber-400 hover:bg-amber-300 text-slate-900 h-12 px-8 text-base font-bold shadow-xl" data-testid="button-final-cta">
                  Commencer gratuitement — 14 jours
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline" className="h-12 px-8 text-base border-white/30 text-white hover:bg-white/10 bg-transparent">
                  Se connecter
                </Button>
              </Link>
            </div>
            <p className="text-white/40 text-xs mt-4">Aucune carte bancaire requise · Configuration en 2 minutes</p>
          </motion.div>
        </div>
      </section>

      {/* ── FOOTER ─────────────────────────────────────── */}
      <footer className="py-10 bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-primary rounded flex items-center justify-center">
              <Globe className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-white">GabonSurveyHub</span>
            <Badge variant="secondary" className="text-xs">2025</Badge>
          </div>
          <p className="text-xs text-slate-400">La plateforme de collecte de donnees terrain au Gabon.</p>
          <div className="flex items-center gap-4 text-xs text-slate-400">
            <a href="#" className="hover:text-white transition-colors">Confidentialite</a>
            <a href="#" className="hover:text-white transition-colors">Conditions</a>
            <a href="#" className="hover:text-white transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
