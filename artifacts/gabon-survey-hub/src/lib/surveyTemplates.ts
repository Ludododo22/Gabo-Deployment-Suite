export type QuestionTemplate = {
  type: string;
  title: string;
  required: boolean;
  options?: string[];
};

export type SurveyTemplate = {
  id: string;
  title: string;
  description: string;
  category: string;
  minPack: "trial" | "pro" | "business" | "enterprise";
  estimatedMinutes: number;
  questionCount: number;
  questions: QuestionTemplate[];
  tags: string[];
};

export const TEMPLATE_CATEGORIES = [
  { id: "all", label: "Tous les modeles" },
  { id: "sante", label: "Sante" },
  { id: "education", label: "Education" },
  { id: "agriculture", label: "Agriculture" },
  { id: "commerce", label: "Commerce" },
  { id: "social", label: "Social" },
  { id: "gouvernance", label: "Gouvernance" },
];

export const SURVEY_TEMPLATES: SurveyTemplate[] = [
  {
    id: "satisfaction-client",
    title: "Satisfaction Client",
    description: "Mesurez la satisfaction de vos clients ou beneficiaires avec un questionnaire NPS et des questions ouvertes.",
    category: "commerce",
    minPack: "trial",
    estimatedMinutes: 5,
    questionCount: 6,
    tags: ["NPS", "satisfaction", "client"],
    questions: [
      { type: "single_choice", title: "Comment avez-vous connu nos services ?", required: true, options: ["Bouche a oreille", "Internet / Reseaux sociaux", "Affiche / Publicite", "Recommandation d'un professionnel", "Autre"] },
      { type: "nps", title: "Sur une echelle de 0 a 10, quelle est la probabilite que vous recommandiez nos services a un proche ?", required: true },
      { type: "scale", title: "Comment evaluez-vous la qualite globale du service recu ?", required: true },
      { type: "single_choice", title: "Avez-vous ete correctement informe sur les delais et les etapes du service ?", required: true, options: ["Oui, completement", "Partiellement", "Non"] },
      { type: "multiple_choice", title: "Quels aspects du service souhaitez-vous voir ameliores ?", required: false, options: ["Temps d'attente", "Accueil du personnel", "Clarte des informations", "Accessibilite des locaux", "Cout du service", "Suivi apres service"] },
      { type: "text", title: "Avez-vous des suggestions ou commentaires supplementaires ?", required: false },
    ],
  },
  {
    id: "enquete-sante-communautaire",
    title: "Sante Communautaire",
    description: "Evaluez l'acces aux soins de sante, les pratiques d'hygiene et les besoins sanitaires d'une communaute.",
    category: "sante",
    minPack: "trial",
    estimatedMinutes: 12,
    questionCount: 10,
    tags: ["sante", "communaute", "hygiene", "soins"],
    questions: [
      { type: "single_choice", title: "Quelle est la structure de sante la plus proche de votre domicile ?", required: true, options: ["Centre de sante de base", "Hopital de district", "Hopital provincial / national", "Clinique privee", "Aucune structure a moins de 10km"] },
      { type: "single_choice", title: "En combien de temps pouvez-vous atteindre cette structure de sante ?", required: true, options: ["Moins de 30 minutes", "Entre 30 minutes et 1 heure", "Plus d'1 heure", "Plus de 2 heures"] },
      { type: "multiple_choice", title: "Quelles sont les principales maladies dans votre communaute ?", required: true, options: ["Paludisme", "Diarrhee / Cholera", "Infections respiratoires", "Malnutrition", "VIH/SIDA", "Diabete / Hypertension", "Autre"] },
      { type: "single_choice", title: "Votre menage dispose-t-il d'une source d'eau potable ?", required: true, options: ["Oui, eau courante au domicile", "Oui, borne fontaine a proximite", "Non, puits ou source non traitee", "Non, eau de riviere"] },
      { type: "single_choice", title: "Les femmes enceintes de votre communaute beneficient-elles de consultations prenatales ?", required: true, options: ["Oui, regulierement", "Parfois", "Rarement", "Non"] },
      { type: "multiple_choice", title: "Quels sont les obstacles a l'acces aux soins de sante ?", required: true, options: ["Couts trop eleves", "Distance trop grande", "Manque de medicaments", "Personnel insuffisant", "Barriere culturelle / traditionnelle", "Aucun obstacle"] },
      { type: "single_choice", title: "Les enfants de moins de 5 ans sont-ils vaccines dans votre communaute ?", required: true, options: ["Oui, la majorite", "Partiellement", "Non, la plupart ne le sont pas", "Je ne sais pas"] },
      { type: "scale", title: "Comment evaluez-vous la qualite globale des soins de sante dans votre communaute ?", required: true },
      { type: "single_choice", title: "Votre menage pratique-t-il le lavage des mains au savon ?", required: true, options: ["Oui, systematiquement", "Parfois", "Rarement", "Non"] },
      { type: "text", title: "Quelles ameliorations proposeriez-vous pour le systeme de sante de votre communaute ?", required: false },
    ],
  },
  {
    id: "recensement-menage",
    title: "Recensement des Menages",
    description: "Collectez les donnees socio-demographiques essentielles d'un menage : composition, logement, activites, revenus.",
    category: "social",
    minPack: "trial",
    estimatedMinutes: 15,
    questionCount: 12,
    tags: ["recensement", "demographie", "menage", "population"],
    questions: [
      { type: "text", title: "Nom du chef de menage", required: true },
      { type: "single_choice", title: "Sexe du chef de menage", required: true, options: ["Masculin", "Feminin"] },
      { type: "number", title: "Age du chef de menage (en annees)", required: true },
      { type: "single_choice", title: "Niveau d'instruction du chef de menage", required: true, options: ["Aucun", "Primaire", "Secondaire premier cycle", "Secondaire second cycle", "Superieur"] },
      { type: "number", title: "Nombre total de personnes dans le menage", required: true },
      { type: "number", title: "Nombre d'enfants de moins de 5 ans", required: true },
      { type: "single_choice", title: "Statut matrimonial du chef de menage", required: true, options: ["Celibataire", "Marie(e) monogame", "Marie(e) polygame", "Divorce(e) / Separe(e)", "Veuf / Veuve"] },
      { type: "single_choice", title: "Type de logement occupé", required: true, options: ["Villa / Maison individuelle", "Appartement", "Maison en bande", "Case traditionnelle", "Autre"] },
      { type: "single_choice", title: "Statut d'occupation du logement", required: true, options: ["Proprietaire", "Locataire", "Loge gratuitement", "Autre"] },
      { type: "multiple_choice", title: "Quelles sont les activites economiques principales du menage ?", required: true, options: ["Agriculture / Elevage / Peche", "Commerce / Vente", "Fonction publique", "Emploi prive formel", "Emploi informel", "Aucune activite"] },
      { type: "single_choice", title: "Le menage a-t-il acces a l'electricite ?", required: true, options: ["Oui, raccordement officiel", "Oui, systeme solaire", "Non"] },
      { type: "geolocation", title: "Position GPS du menage", required: false },
    ],
  },
  {
    id: "evaluation-agricole",
    title: "Evaluation Agricole",
    description: "Evaluez les pratiques agricoles, l'utilisation des intrants et les rendements des exploitations agricoles.",
    category: "agriculture",
    minPack: "trial",
    estimatedMinutes: 10,
    questionCount: 9,
    tags: ["agriculture", "exploitation", "intrants", "rendement"],
    questions: [
      { type: "text", title: "Nom de l'exploitant(e) agricole", required: true },
      { type: "number", title: "Superficie totale cultivee (en hectares)", required: true },
      { type: "multiple_choice", title: "Quelles cultures pratiquez-vous principalement ?", required: true, options: ["Manioc", "Plantain / Banane", "Mais", "Arachide", "Cacao / Cafe", "Palmier a huile", "Maraichage", "Autre"] },
      { type: "single_choice", title: "Utilisez-vous des engrais ou des pesticides ?", required: true, options: ["Oui, systematiquement", "Parfois", "Non, agriculture biologique", "Non, pas les moyens"] },
      { type: "single_choice", title: "Avez-vous acces a un systeme d'irrigation ?", required: true, options: ["Oui", "Non, dependance a la pluie uniquement"] },
      { type: "multiple_choice", title: "Quelles sont les principales difficultes rencontrees ?", required: true, options: ["Acces au financement", "Manque d'intrants", "Ravageurs et maladies", "Problemes fonciers", "Manque de formation technique", "Difficulte d'ecoulement des produits"] },
      { type: "single_choice", title: "Etes-vous membre d'une cooperative ou groupement agricole ?", required: true, options: ["Oui", "Non"] },
      { type: "scale", title: "Comment evaluez-vous votre rendement agricole cette annee par rapport a l'annee precedente ?", required: true },
      { type: "geolocation", title: "Localisation GPS de l'exploitation", required: false },
    ],
  },
  {
    id: "enquete-scolarisation",
    title: "Scolarisation et Acces a l'Education",
    description: "Evaluez le taux de scolarisation, les conditions d'apprentissage et les barrieres educatives dans une communaute.",
    category: "education",
    minPack: "trial",
    estimatedMinutes: 8,
    questionCount: 8,
    tags: ["education", "scolarisation", "enfants", "ecole"],
    questions: [
      { type: "number", title: "Nombre d'enfants en age scolaire (6-18 ans) dans le menage", required: true },
      { type: "number", title: "Nombre d'enfants actuellement scolarises", required: true },
      { type: "single_choice", title: "A quel niveau se trouve l'ecole la plus proche ?", required: true, options: ["Maternelle / Primaire dans la localite", "Primaire a moins de 3km", "Primaire a plus de 3km", "Collège / Lycee a plus de 10km", "Aucune ecole accessible"] },
      { type: "multiple_choice", title: "Pourquoi certains enfants ne vont-ils pas a l'ecole ?", required: false, options: ["Couts des frais de scolarite", "Distance trop grande", "Necessite de travailler", "Mariage precoce", "Manque d'interet", "Ecole en mauvais etat", "Aucune barriere, tous sont scolarises"] },
      { type: "single_choice", title: "Les enfants disposent-ils de fournitures scolaires adequates ?", required: true, options: ["Oui, completement", "Partiellement", "Non"] },
      { type: "single_choice", title: "L'ecole dispose-t-elle de toilettes separees filles/garcons ?", required: true, options: ["Oui", "Non", "Je ne sais pas"] },
      { type: "scale", title: "Comment evaluez-vous la qualite de l'enseignement dans l'etablissement de vos enfants ?", required: true },
      { type: "text", title: "Quelles mesures permettraient d'ameliorer la scolarisation dans votre communaute ?", required: false },
    ],
  },
  {
    id: "audit-gouvernance-locale",
    title: "Gouvernance et Services Publics",
    description: "Evaluez la qualite des services publics locaux, la transparence et la participation citoyenne dans votre commune.",
    category: "gouvernance",
    minPack: "pro",
    estimatedMinutes: 10,
    questionCount: 9,
    tags: ["gouvernance", "service public", "mairie", "transparence"],
    questions: [
      { type: "single_choice", title: "Comment qualifiez-vous le fonctionnement de votre commune ?", required: true, options: ["Tres satisfaisant", "Satisfaisant", "Passable", "Insatisfaisant", "Tres insatisfaisant"] },
      { type: "multiple_choice", title: "Quels services publics avez-vous utilises au cours des 12 derniers mois ?", required: true, options: ["Etat civil (actes de naissance, mariage)", "Services sanitaires communaux", "Infrastructures routieres", "Collecte des ordures", "Eclairage public", "Marche public"] },
      { type: "scale", title: "Evaluez la qualite des services d'etat civil dans votre commune", required: true },
      { type: "single_choice", title: "Avez-vous deja participe a une reunion publique ou consultation citoyenne ?", required: true, options: ["Oui, plusieurs fois", "Oui, une fois", "Non, mais je souhaite y participer", "Non, pas interesse"] },
      { type: "single_choice", title: "Avez-vous acces aux informations sur le budget et les depenses de votre commune ?", required: true, options: ["Oui, facilement", "Partiellement", "Non"] },
      { type: "multiple_choice", title: "Quels sont les problemes les plus urgents dans votre commune ?", required: true, options: ["Routes et transports", "Eau et assainissement", "Electricite", "Education", "Sante", "Securite", "Emploi et activite economique"] },
      { type: "single_choice", title: "Faites-vous confiance aux autorites locales pour gerer les ressources de la commune ?", required: true, options: ["Oui, tout a fait", "Plutot oui", "Plutot non", "Non, pas du tout"] },
      { type: "scale", title: "Evaluez la transparence et la communication de votre mairie", required: true },
      { type: "text", title: "Quelles sont vos principales recommandations pour ameliorer la gouvernance locale ?", required: false },
    ],
  },
  {
    id: "etude-marche",
    title: "Etude de Marche",
    description: "Analysez le potentiel commercial d'un produit ou service : connaissance du marche, comportement d'achat et concurrence.",
    category: "commerce",
    minPack: "pro",
    estimatedMinutes: 10,
    questionCount: 9,
    tags: ["marche", "commerce", "produit", "consommateur"],
    questions: [
      { type: "single_choice", title: "Connaissez-vous ce type de produit / service ?", required: true, options: ["Oui, j'en utilise deja", "Oui, j'en ai entendu parler", "Non"] },
      { type: "single_choice", title: "Quelle est votre tranche d'age ?", required: true, options: ["Moins de 25 ans", "25 - 35 ans", "36 - 45 ans", "46 - 55 ans", "Plus de 55 ans"] },
      { type: "single_choice", title: "Quelle est votre situation professionnelle actuelle ?", required: true, options: ["Salarie secteur prive", "Fonctionnaire", "Entrepreneur / Commercant", "Etudiant", "Sans emploi"] },
      { type: "multiple_choice", title: "Quels criteres influencent le plus votre decision d'achat ?", required: true, options: ["Prix / Rapport qualite-prix", "Qualite du produit", "Marque et reputation", "Facilite d'acces / Livraison", "Recommandation de proches", "Service apres-vente"] },
      { type: "single_choice", title: "Combien seriez-vous pret(e) a depenser pour ce type de produit / service ?", required: true, options: ["Moins de 5 000 FCFA", "5 000 - 20 000 FCFA", "20 000 - 50 000 FCFA", "50 000 - 100 000 FCFA", "Plus de 100 000 FCFA"] },
      { type: "multiple_choice", title: "Ou achetez-vous habituellement ce type de produit ?", required: true, options: ["Supermarche / Grande surface", "Marche traditionnel", "Boutique de quartier", "En ligne / Livraison", "Directement au producteur"] },
      { type: "single_choice", title: "A quelle frequence achetez-vous ce type de produit ?", required: true, options: ["Quotidiennement", "Plusieurs fois par semaine", "Hebdomadairement", "Mensuellement", "Occasionnellement"] },
      { type: "nps", title: "Si ce produit existait, quelle est la probabilite que vous l'achetiez ?", required: true },
      { type: "text", title: "Quelles fonctionnalites ou caracteristiques vous sembleraient indispensables ?", required: false },
    ],
  },
  {
    id: "audit-securite-terrain",
    title: "Audit de Securite Terrain",
    description: "Evaluez les risques securitaires, la presence de conflits et les conditions de travail des equipes sur le terrain.",
    category: "gouvernance",
    minPack: "business",
    estimatedMinutes: 8,
    questionCount: 8,
    tags: ["securite", "terrain", "risque", "audit"],
    questions: [
      { type: "single_choice", title: "Comment evaluez-vous le niveau de securite dans la zone d'enquete ?", required: true, options: ["Tres securisee", "Securisee", "Moderement securisee", "Peu securisee", "Tres dangereuse"] },
      { type: "multiple_choice", title: "Quels types de risques avez-vous observes ?", required: true, options: ["Tensions communautaires", "Presence de groupes armes", "Criminalite / Banditisme", "Risques naturels (inondations, etc.)", "Barrieres routieres non officielles", "Aucun risque observe"] },
      { type: "single_choice", title: "Y a-t-il eu des incidents de securite lors de la collecte de donnees ?", required: true, options: ["Oui, graves", "Oui, mineurs", "Non"] },
      { type: "single_choice", title: "L'acces a la zone etait-il possible sans escorte ou autorisation speciale ?", required: true, options: ["Oui, acces libre", "Partiellement, certaines zones restreintes", "Non, escorte necessaire"] },
      { type: "single_choice", title: "La population locale a-t-elle ete cooperative avec l'equipe d'enquete ?", required: true, options: ["Tres cooperative", "Cooperative", "Neutre / Indifferente", "Peu cooperative", "Hostile"] },
      { type: "multiple_choice", title: "Quels equipements de securite etaient disponibles pour l'equipe ?", required: true, options: ["Telephone portable et communication", "Kit de premiers secours", "Vehicule en bon etat", "Contacts d'urgence identifies", "Protocole d'evacuation connu", "Aucun"] },
      { type: "scale", title: "Comment evaluez-vous la preparation securitaire globale de la mission ?", required: true },
      { type: "geolocation", title: "Localisation GPS du site d'audit", required: false },
    ],
  },
  {
    id: "evaluation-programme",
    title: "Evaluation de Programme / Projet",
    description: "Evaluez l'impact et la performance d'un programme de developpement : pertinence, efficacite, durabilite.",
    category: "social",
    minPack: "business",
    estimatedMinutes: 12,
    questionCount: 10,
    tags: ["programme", "impact", "evaluation", "ONG", "projet"],
    questions: [
      { type: "single_choice", title: "Connaissiez-vous ce programme avant d'en beneficier ?", required: true, options: ["Oui, parfaitement", "Partiellement", "Non"] },
      { type: "single_choice", title: "Comment avez-vous ete informe(e) de ce programme ?", required: true, options: ["Agents communautaires", "Autorites locales", "Media (radio, TV)", "Bouche a oreille", "Reseaux sociaux"] },
      { type: "multiple_choice", title: "Quels benefices avez-vous tire de ce programme ?", required: true, options: ["Amelioration de mes revenus", "Acces a des soins de sante", "Formation et competences nouvelles", "Amelioration du logement", "Acces a l'eau potable", "Acces a l'education", "Autre"] },
      { type: "scale", title: "Dans quelle mesure ce programme a-t-il repondu a vos besoins ?", required: true },
      { type: "scale", title: "Comment evaluez-vous la qualite des activites et prestations du programme ?", required: true },
      { type: "single_choice", title: "Le programme a-t-il implique la communaute dans sa conception et sa mise en oeuvre ?", required: true, options: ["Oui, fortement impliquee", "Partiellement", "Non, decisions prises sans consultation"] },
      { type: "multiple_choice", title: "Quels sont les principaux points faibles du programme ?", required: false, options: ["Duree insuffisante", "Ressources financieres limitees", "Mauvaise coordination", "Manque de suivi post-programme", "Communication inadequate", "Aucun point faible"] },
      { type: "single_choice", title: "Pensez-vous que les benefices du programme seront durables apres sa fin ?", required: true, options: ["Oui, tout a fait", "Probablement", "Peu probable", "Non"] },
      { type: "nps", title: "Sur une echelle de 0 a 10, recommanderiez-vous ce programme a d'autres communautes ?", required: true },
      { type: "text", title: "Quelles recommandations formuleriez-vous pour ameliorer ce programme ou sa mise en oeuvre ?", required: false },
    ],
  },
];

export const PACK_ORDER = ["trial", "pro", "business", "enterprise"] as const;
export type PackTier = typeof PACK_ORDER[number];

export function isTemplateAvailable(templateMinPack: PackTier, userPack: PackTier): boolean {
  return PACK_ORDER.indexOf(userPack) >= PACK_ORDER.indexOf(templateMinPack);
}
