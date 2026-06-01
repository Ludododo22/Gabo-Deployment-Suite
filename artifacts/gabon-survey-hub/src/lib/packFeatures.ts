export type PackTier = "trial" | "pro" | "business" | "enterprise";

export type ToolFeature = {
  id: string;
  label: string;
  description: string;
  minPack: PackTier;
  category: "questions" | "logique" | "qualite" | "partage" | "export" | "integration";
};

export const PACK_ORDER: PackTier[] = ["trial", "pro", "business", "enterprise"];

export const PACK_LABELS: Record<PackTier, string> = {
  trial: "Essai",
  pro: "Pro",
  business: "Business",
  enterprise: "Enterprise",
};

export const PACK_COLORS: Record<PackTier, string> = {
  trial: "bg-slate-100 text-slate-600 border-slate-200",
  pro: "bg-blue-100 text-blue-700 border-blue-200",
  business: "bg-purple-100 text-purple-700 border-purple-200",
  enterprise: "bg-amber-100 text-amber-700 border-amber-200",
};

export const ALL_TOOLS: ToolFeature[] = [
  // Questions types
  { id: "q-text", label: "Texte court / long", description: "Reponse textuelle libre", minPack: "trial", category: "questions" },
  { id: "q-number", label: "Numerique", description: "Saisie d'un nombre", minPack: "trial", category: "questions" },
  { id: "q-choice", label: "Choix unique / multiple", description: "Cases a cocher ou boutons radio", minPack: "trial", category: "questions" },
  { id: "q-scale", label: "Echelle de notation", description: "Note de 1 a 5 ou 1 a 10", minPack: "trial", category: "questions" },
  { id: "q-date", label: "Date et heure", description: "Selecteur de date / heure", minPack: "trial", category: "questions" },
  { id: "q-geo", label: "Geolocalisation GPS", description: "Capture automatique de la position", minPack: "trial", category: "questions" },
  { id: "q-nps", label: "NPS (Net Promoter Score)", description: "Echelle 0-10 standardisee", minPack: "pro", category: "questions" },
  { id: "q-photo", label: "Upload photo", description: "Prise de photo depuis l'appareil", minPack: "pro", category: "questions" },
  { id: "q-signature", label: "Signature numerique", description: "Signature tactile de l'enquete", minPack: "pro", category: "questions" },
  { id: "q-ranking", label: "Classement", description: "Ordonner des elements par priorite", minPack: "pro", category: "questions" },
  { id: "q-matrix", label: "Matrice / Tableau", description: "Grille de notation multi-criteres", minPack: "business", category: "questions" },
  { id: "q-audio", label: "Enregistrement audio", description: "Capture vocale des reponses", minPack: "business", category: "questions" },

  // Logique
  { id: "l-skip", label: "Logique de saut conditionnelle", description: "Afficher des questions selon les reponses precedentes", minPack: "pro", category: "logique" },
  { id: "l-branch", label: "Branchement multi-conditions", description: "Conditions complexes ET/OU", minPack: "business", category: "logique" },
  { id: "l-calc", label: "Score et calcul automatique", description: "Calculer un score total automatiquement", minPack: "business", category: "logique" },

  // Qualite
  { id: "q2-geofence", label: "Geofencing (zone GPS)", description: "Limiter l'enquete a une zone geographique definie", minPack: "pro", category: "qualite" },
  { id: "q2-anti-fraude", label: "Detection anti-fraude", description: "Detecter les reponses trop rapides ou repetitives", minPack: "business", category: "qualite" },
  { id: "q2-horodatage", label: "Horodatage automatique", description: "Enregistrer l'heure precise de chaque reponse", minPack: "trial", category: "qualite" },
  { id: "q2-offline", label: "Mode hors-ligne (offline)", description: "Collecter sans connexion Internet", minPack: "trial", category: "qualite" },
  { id: "q2-audio-ambient", label: "Enregistrement ambiant discret", description: "Enregistrement audio de contexte (avec consentement)", minPack: "enterprise", category: "qualite" },

  // Partage
  { id: "s-qr", label: "QR Code de partage", description: "Generer un QR code pour partager l'enquete", minPack: "pro", category: "partage" },
  { id: "s-link", label: "Lien de partage public", description: "Lien direct vers le formulaire", minPack: "trial", category: "partage" },
  { id: "s-embed", label: "Integration site web", description: "Code HTML pour integrer le formulaire", minPack: "business", category: "partage" },
  { id: "s-brand", label: "Branding personnalise", description: "Logo, couleurs et charte graphique de l'organisation", minPack: "business", category: "partage" },

  // Export
  { id: "e-csv", label: "Export CSV", description: "Telecharger les donnees en format CSV", minPack: "pro", category: "export" },
  { id: "e-excel", label: "Export Excel (XLSX)", description: "Rapport detaille en format tableur", minPack: "pro", category: "export" },
  { id: "e-pdf", label: "Rapport PDF automatique", description: "Rapport mis en page et pret a imprimer", minPack: "business", category: "export" },
  { id: "e-api", label: "Acces API (JSON / Webhook)", description: "Integration avec vos systemes existants", minPack: "business", category: "export" },

  // Integration
  { id: "i-multilang", label: "Multi-langue", description: "Formulaire disponible en plusieurs langues", minPack: "enterprise", category: "integration" },
  { id: "i-onpremise", label: "Deploiement on-premise", description: "Hebergement sur vos propres serveurs", minPack: "enterprise", category: "integration" },
  { id: "i-sla", label: "SLA garanti 99.9%", description: "Accord de niveau de service garanti", minPack: "enterprise", category: "integration" },
];

export const TOOL_CATEGORY_LABELS: Record<string, string> = {
  questions: "Types de questions",
  logique: "Logique conditionnelle",
  qualite: "Controle qualite terrain",
  partage: "Partage et diffusion",
  export: "Export et rapports",
  integration: "Integrations avancees",
};

export function isFeatureAvailable(toolMinPack: PackTier, userPack: PackTier): boolean {
  return PACK_ORDER.indexOf(userPack) >= PACK_ORDER.indexOf(toolMinPack);
}

export function getAvailableTools(userPack: PackTier): ToolFeature[] {
  return ALL_TOOLS.filter(t => isFeatureAvailable(t.minPack, userPack));
}

export function getLockedTools(userPack: PackTier): ToolFeature[] {
  return ALL_TOOLS.filter(t => !isFeatureAvailable(t.minPack, userPack));
}

export function getNextPack(currentPack: PackTier): PackTier | null {
  const idx = PACK_ORDER.indexOf(currentPack);
  return idx < PACK_ORDER.length - 1 ? PACK_ORDER[idx + 1] : null;
}
