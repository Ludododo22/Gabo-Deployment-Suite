/**
 * Seed script — utilisateurs de test GabonSurveyHub
 * Usage: pnpm --filter @workspace/api-server run seed
 */
import bcrypt from "bcryptjs";
import { db, usersTable, organizationsTable, surveysTable, questionsTable, PERMISSIONS } from "@workspace/db";
import { eq } from "drizzle-orm";

const PASSWORD = "Demo1234!";

const OWNER_PERMS =
  PERMISSIONS.CAN_CREATE_PROJECT |
  PERMISSIONS.CAN_INVITE_USERS |
  PERMISSIONS.CAN_VIEW_ALL_RESPONSES |
  PERMISSIONS.CAN_EXPORT_DATA |
  PERMISSIONS.CAN_MANAGE_BILLING |
  PERMISSIONS.CAN_ASSIGN_MISSIONS;

const ADMIN_PERMS =
  PERMISSIONS.CAN_CREATE_PROJECT |
  PERMISSIONS.CAN_INVITE_USERS |
  PERMISSIONS.CAN_VIEW_ALL_RESPONSES |
  PERMISSIONS.CAN_EXPORT_DATA |
  PERMISSIONS.CAN_ASSIGN_MISSIONS;

const CHEF_PERMS =
  PERMISSIONS.CAN_VIEW_ALL_RESPONSES |
  PERMISSIONS.CAN_ASSIGN_MISSIONS;

// ─── Helpers ─────────────────────────────────────────────────
async function upsertUser(data: {
  email: string; fullName: string; role: any;
  organizationId: string; parentUserId?: string | null; permissions: number;
}): Promise<string> {
  const existing = await db.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.email, data.email)).limit(1);
  if (existing.length > 0) {
    console.log(`  ⚠️  ${data.email} existe déjà — ignoré`);
    return existing[0].id;
  }
  const passwordHash = await bcrypt.hash(PASSWORD, 10);
  const [user] = await db.insert(usersTable).values({
    email: data.email,
    passwordHash,
    fullName: data.fullName,
    role: data.role,
    organizationId: data.organizationId,
    parentUserId: data.parentUserId ?? null,
    permissions: data.permissions,
    isActive: true,
  }).returning({ id: usersTable.id });
  console.log(`  ✅  ${data.role.padEnd(14)} ${data.email}`);
  return user.id;
}

// ─── Main ────────────────────────────────────────────────────
async function seed() {
  console.log("\n🌱  GabonSurveyHub — Seed des utilisateurs de test\n");

  // 1. Organisation démo
  let orgId: string;
  const existingOrg = await db.select({ id: organizationsTable.id })
    .from(organizationsTable)
    .where(eq(organizationsTable.name, "Ministere de la Sante - Demo"))
    .limit(1);

  if (existingOrg.length > 0) {
    orgId = existingOrg[0].id;
    console.log("  ⚠️  Organisation 'Ministere de la Sante - Demo' déjà existante — réutilisée\n");
  } else {
    const [org] = await db.insert(organizationsTable).values({
      name: "Ministere de la Sante - Demo",
      subscriptionTier: "business",
      maxUsers: 25,
      maxProjects: 100,
      maxResponses: 50000,
      themeColor: "#1E3A8A",
      trialEndsAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
    }).returning({ id: organizationsTable.id });
    orgId = org.id;
    console.log("  ✅  Organisation créée : Ministere de la Sante - Demo (plan Business)\n");
  }

  // 2. Utilisateurs — un par rôle
  console.log("👥  Création des utilisateurs :\n");

  const ownerId = await upsertUser({ email: "owner@demo.ga", fullName: "Dr. Amina Obame", role: "OWNER", organizationId: orgId, permissions: OWNER_PERMS });
  const adminId = await upsertUser({ email: "admin@demo.ga", fullName: "Paul Ndong", role: "ADMIN_AGENCE", organizationId: orgId, parentUserId: ownerId, permissions: ADMIN_PERMS });
  const chefId  = await upsertUser({ email: "chef@demo.ga",  fullName: "Marie Moussavou", role: "CHEF_EQUIPE", organizationId: orgId, parentUserId: adminId, permissions: CHEF_PERMS });
  await upsertUser({ email: "enqueteur1@demo.ga", fullName: "Jean Mba", role: "ENQUETEUR", organizationId: orgId, parentUserId: chefId, permissions: 0 });
  await upsertUser({ email: "enqueteur2@demo.ga", fullName: "Sophie Ondo", role: "ENQUETEUR", organizationId: orgId, parentUserId: chefId, permissions: 0 });

  // lier le owner à l'org
  await db.update(organizationsTable)
    .set({ ownerId })
    .where(eq(organizationsTable.id, orgId));

  // 3. Enquêtes de démonstration
  console.log("\n📋  Création des enquêtes de démonstration :\n");

  const demoSurveys = [
    {
      title: "Enquete Satisfaction Hopitaux 2025",
      description: "Evaluation de la satisfaction des patients dans les hopitaux de Libreville",
      status: "published" as const,
      publishedAt: new Date(),
      questions: [
        { title: "Comment evaluez-vous la qualite de l'accueil ?", type: "scale", required: true, options: null },
        { title: "Avez-vous ete pris en charge dans un delai raisonnable ?", type: "single_choice", required: true, options: ["Oui, moins de 30 min", "Oui, entre 30 min et 1h", "Non, plus d'1h", "Pas encore pris en charge"] },
        { title: "Notez la qualite des soins recus", type: "nps", required: true, options: null },
        { title: "Remarques ou suggestions", type: "text", required: false, options: null },
      ],
    },
    {
      title: "Recensement Population Zone Nord",
      description: "Collecte de donnees demographiques dans les provinces du Nord-Gabon",
      status: "draft" as const,
      publishedAt: null,
      questions: [
        { title: "Taille du menage (nombre de personnes)", type: "number", required: true, options: null },
        { title: "Acces a l'eau potable ?", type: "single_choice", required: true, options: ["Robinet domicile", "Borne-fontaine", "Puits", "Riviere/source", "Aucun acces"] },
        { title: "Sources de revenu du menage", type: "multiple_choice", required: false, options: ["Agriculture", "Elevage", "Peche", "Commerce", "Fonctionnaire", "Sans emploi", "Autre"] },
        { title: "Distance jusqu'au centre de sante le plus proche (km)", type: "number", required: true, options: null },
        { title: "Localisation GPS du menage", type: "geolocation", required: false, options: null },
      ],
    },
    {
      title: "Evaluation Programme Nutrition Enfants",
      description: "Suivi nutritionnel des enfants de 0 a 5 ans dans les zones rurales",
      status: "published" as const,
      publishedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      questions: [
        { title: "Age de l'enfant (mois)", type: "number", required: true, options: null },
        { title: "L'enfant a-t-il ete allaite ?", type: "single_choice", required: true, options: ["Oui, exclusivement", "Oui, partiellement", "Non"] },
        { title: "Frequence des repas par jour", type: "scale", required: true, options: null },
        { title: "Signes de malnutrition observes ?", type: "multiple_choice", required: false, options: ["Aucun", "Poids insuffisant", "Retard de croissance", "Oedemes", "Cheveux decolores"] },
        { title: "Photo de l'enfant (avec consentement)", type: "photo", required: false, options: null },
      ],
    },
  ];

  for (const s of demoSurveys) {
    const existing = await db.select({ id: surveysTable.id })
      .from(surveysTable)
      .where(eq(surveysTable.title, s.title))
      .limit(1);

    if (existing.length > 0) {
      console.log(`  ⚠️  "${s.title}" existe déjà — ignorée`);
      continue;
    }

    const [survey] = await db.insert(surveysTable).values({
      title: s.title,
      description: s.description,
      status: s.status,
      organizationId: orgId,
      createdById: ownerId,
      geofencingEnabled: false,
      publishedAt: s.publishedAt,
    }).returning({ id: surveysTable.id });

    for (let i = 0; i < s.questions.length; i++) {
      const q = s.questions[i];
      await db.insert(questionsTable).values({
        surveyId: survey.id,
        type: q.type as any,
        title: q.title,
        required: q.required,
        position: i,
        options: q.options,
      });
    }
    console.log(`  ✅  [${s.status.toUpperCase().padEnd(9)}] "${s.title}" (${s.questions.length} questions)`);
  }

  // 4. Résumé
  console.log("\n" + "─".repeat(58));
  console.log("🎉  Seed terminé ! Comptes de test disponibles :\n");
  console.log("  Organisation : Ministere de la Sante - Demo (Business)");
  console.log("  Mot de passe : Demo1234!  (identique pour tous)\n");

  const table = [
    ["Rôle",          "Email",                 "Nom"],
    ["─────────────", "─────────────────────", "──────────────────"],
    ["OWNER",         "owner@demo.ga",         "Dr. Amina Obame"],
    ["ADMIN_AGENCE",  "admin@demo.ga",         "Paul Ndong"],
    ["CHEF_EQUIPE",   "chef@demo.ga",          "Marie Moussavou"],
    ["ENQUETEUR",     "enqueteur1@demo.ga",    "Jean Mba"],
    ["ENQUETEUR",     "enqueteur2@demo.ga",    "Sophie Ondo"],
  ];
  for (const [r, e, n] of table) {
    console.log(`  ${r.padEnd(14)} ${e.padEnd(24)} ${n}`);
  }
  console.log();

  process.exit(0);
}

seed().catch(err => {
  console.error("❌  Erreur :", err.message);
  process.exit(1);
});
