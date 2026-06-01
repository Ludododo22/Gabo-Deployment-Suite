/**
 * Seed script — utilisateurs de test GabonSurveyHub
 * Usage: node scripts/seed.mjs
 *
 * Crée une organisation démo + 5 utilisateurs (un par rôle) + 2 enquêtes de démonstration.
 * Idempotent : ignore les emails déjà existants.
 */

import { createRequire } from "module";
const require = createRequire(import.meta.url);
const bcrypt = require("bcryptjs");
const pg = require("pg");

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  console.error("❌  DATABASE_URL manquant");
  process.exit(1);
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// ─── Constantes ───────────────────────────────────────────────
const PASSWORD = "Demo1234!";
const PERMISSIONS = {
  CAN_CREATE_PROJECT:    1,
  CAN_INVITE_USERS:      2,
  CAN_VIEW_ALL_RESPONSES:4,
  CAN_EXPORT_DATA:       8,
  CAN_MANAGE_BILLING:   16,
  CAN_ASSIGN_MISSIONS:  32,
};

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

const ENQUETEUR_PERMS = 0;

// ─── Helpers ──────────────────────────────────────────────────
async function query(sql, params = []) {
  const client = await pool.connect();
  try {
    return await client.query(sql, params);
  } finally {
    client.release();
  }
}

function uuid() {
  return crypto.randomUUID();
}

async function upsertUser({ id, email, fullName, role, organizationId, parentUserId, permissions }) {
  const existing = await query("SELECT id FROM users WHERE email = $1", [email]);
  if (existing.rows.length > 0) {
    console.log(`  ⚠️  ${email} existe déjà — ignoré`);
    return existing.rows[0].id;
  }
  const hash = await bcrypt.hash(PASSWORD, 10);
  await query(
    `INSERT INTO users (id, email, password_hash, full_name, role, organization_id, parent_user_id, permissions, is_active, created_at, updated_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,true,NOW(),NOW())`,
    [id, email, hash, fullName, role, organizationId, parentUserId ?? null, permissions]
  );
  console.log(`  ✅  ${role.padEnd(14)} ${email}`);
  return id;
}

// ─── Main ─────────────────────────────────────────────────────
async function seed() {
  console.log("\n🌱  GabonSurveyHub — Seed des utilisateurs de test\n");

  // 1. Organisation démo
  let orgId;
  const existingOrg = await query("SELECT id FROM organizations WHERE name = $1", ["Ministere de la Sante - Demo"]);
  if (existingOrg.rows.length > 0) {
    orgId = existingOrg.rows[0].id;
    console.log("  ⚠️  Organisation 'Ministere de la Sante - Demo' existe déjà — réutilisée\n");
  } else {
    orgId = uuid();
    await query(
      `INSERT INTO organizations (id, name, subscription_tier, max_users, max_projects, max_responses, theme_color, created_at, updated_at)
       VALUES ($1,$2,'business',25,100,50000,'#1E3A8A',NOW(),NOW())`,
      [orgId, "Ministere de la Sante - Demo"]
    );
    console.log("  ✅  Organisation créée : Ministere de la Sante - Demo (plan Business)\n");
  }

  // 2. Utilisateurs — un par rôle
  console.log("👥  Création des utilisateurs :\n");

  const ownerId  = await upsertUser({ id: uuid(), email: "owner@demo.ga",       fullName: "Dr. Amina Obame",    role: "OWNER",         organizationId: orgId, permissions: OWNER_PERMS });
  const adminId  = await upsertUser({ id: uuid(), email: "admin@demo.ga",       fullName: "Paul Ndong",         role: "ADMIN_AGENCE",  organizationId: orgId, parentUserId: ownerId, permissions: ADMIN_PERMS });
  const chefId   = await upsertUser({ id: uuid(), email: "chef@demo.ga",        fullName: "Marie Moussavou",    role: "CHEF_EQUIPE",   organizationId: orgId, parentUserId: adminId, permissions: CHEF_PERMS });
  const enq1Id   = await upsertUser({ id: uuid(), email: "enqueteur1@demo.ga",  fullName: "Jean Mba",           role: "ENQUETEUR",     organizationId: orgId, parentUserId: chefId, permissions: ENQUETEUR_PERMS });
  const enq2Id   = await upsertUser({ id: uuid(), email: "enqueteur2@demo.ga",  fullName: "Sophie Ondo",        role: "ENQUETEUR",     organizationId: orgId, parentUserId: chefId, permissions: ENQUETEUR_PERMS });

  // Mettre à jour ownerId sur l'org si pas encore fait
  await query("UPDATE organizations SET owner_id = $1 WHERE id = $2 AND owner_id IS NULL", [ownerId, orgId]);

  // 3. Enquêtes de démonstration
  console.log("\n📋  Création des enquêtes de démonstration :\n");

  const surveys = [
    {
      id: uuid(),
      title: "Enquete Satisfaction Hopitaux 2025",
      description: "Evaluation de la satisfaction des patients dans les hopitaux de Libreville",
      status: "published",
      publishedAt: new Date().toISOString(),
      questions: [
        { title: "Comment evaluez-vous la qualite de l'accueil ?", type: "scale", required: true, options: null },
        { title: "Avez-vous ete pris en charge dans un delai raisonnable ?", type: "single_choice", required: true, options: ["Oui, moins de 30 min", "Oui, entre 30 min et 1h", "Non, plus d'1h", "Pas encore pris en charge"] },
        { title: "Notez la qualite des soins recus (0 = mauvais, 10 = excellent)", type: "nps", required: true, options: null },
        { title: "Remarques ou suggestions", type: "text", required: false, options: null },
      ],
    },
    {
      id: uuid(),
      title: "Recensement Population Zone Nord",
      description: "Collecte de donnees demographiques dans les provinces du Nord-Gabon",
      status: "draft",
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
      id: uuid(),
      title: "Evaluation Programme Nutrition Enfants",
      description: "Suivi nutritionnel des enfants de 0 a 5 ans dans les zones rurales",
      status: "published",
      publishedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      questions: [
        { title: "Age de l'enfant (mois)", type: "number", required: true, options: null },
        { title: "L'enfant a-t-il ete allaite ?", type: "single_choice", required: true, options: ["Oui, exclusivement", "Oui, partiellement", "Non"] },
        { title: "Frequence des repas par jour", type: "scale", required: true, options: null },
        { title: "Signes de malnutrition observes ?", type: "multiple_choice", required: false, options: ["Aucun", "Poids insuffisant", "Retard de croissance", "Oedemes", "Cheveux decolores"] },
        { title: "Photo de l'enfant (avec consentement)", type: "photo", required: false, options: null },
      ],
    },
  ];

  for (const survey of surveys) {
    const existing = await query("SELECT id FROM surveys WHERE title = $1 AND organization_id = $2", [survey.title, orgId]);
    if (existing.rows.length > 0) {
      console.log(`  ⚠️  "${survey.title}" existe déjà — ignorée`);
      continue;
    }

    await query(
      `INSERT INTO surveys (id, title, description, status, organization_id, created_by_id, geofencing_enabled, published_at, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,false,$7,NOW(),NOW())`,
      [survey.id, survey.title, survey.description, survey.status, orgId, ownerId, survey.publishedAt]
    );

    for (let i = 0; i < survey.questions.length; i++) {
      const q = survey.questions[i];
      await query(
        `INSERT INTO questions (id, survey_id, type, title, required, position, options, created_at, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,NOW(),NOW())`,
        [uuid(), survey.id, q.type, q.title, q.required, i, q.options ? JSON.stringify(q.options) : null]
      );
    }
    console.log(`  ✅  [${survey.status.toUpperCase().padEnd(9)}] "${survey.title}" (${survey.questions.length} questions)`);
  }

  // 4. Résumé
  console.log("\n" + "─".repeat(56));
  console.log("🎉  Seed terminé ! Comptes de test disponibles :\n");
  console.log("  Organisation : Ministere de la Sante - Demo");
  console.log("  Mot de passe : Demo1234!  (pour tous les comptes)\n");

  const rows = [
    ["Rôle",           "Email",                  "Nom"],
    ["─────────────",  "──────────────────────",  "──────────────────"],
    ["OWNER",          "owner@demo.ga",           "Dr. Amina Obame"],
    ["ADMIN_AGENCE",   "admin@demo.ga",           "Paul Ndong"],
    ["CHEF_EQUIPE",    "chef@demo.ga",            "Marie Moussavou"],
    ["ENQUETEUR",      "enqueteur1@demo.ga",      "Jean Mba"],
    ["ENQUETEUR",      "enqueteur2@demo.ga",      "Sophie Ondo"],
  ];
  for (const [role, email, name] of rows) {
    console.log(`  ${role.padEnd(15)} ${email.padEnd(25)} ${name}`);
  }
  console.log();

  await pool.end();
}

seed().catch(err => {
  console.error("❌  Erreur :", err.message);
  process.exit(1);
});
