import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Globe, Eye, EyeOff, AlertCircle, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

const BENEFITS = [
  "14 jours d'essai gratuit, sans carte bancaire",
  "Acces au mode offline PWA immediatement",
  "Support technique inclus",
];

export default function Register() {
  const [, navigate] = useLocation();
  const { setToken } = useAuth();
  const [form, setForm] = useState({ fullName: "", email: "", password: "", organizationName: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function update(field: string, value: string) {
    setForm(f => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (form.password.length < 8) { setError("Le mot de passe doit contenir au moins 8 caracteres."); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Erreur d'inscription"); return; }
      setToken(data.token);
      toast.success("Bienvenue sur GabonSurveyHub !");
      navigate("/dashboard");
    } catch {
      setError("Erreur reseau. Veuillez reessayer.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-lg">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <div className="text-center mb-8">
            <Link href="/" className="inline-flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
                <Globe className="w-5 h-5 text-white" />
              </div>
              <span className="font-black text-xl text-foreground">GabonSurveyHub</span>
            </Link>
            <h1 className="text-2xl font-black text-foreground">Creer votre espace</h1>
            <p className="text-muted-foreground mt-1 text-sm">Essai gratuit de 14 jours, aucune carte requise</p>
          </div>

          <div className="flex gap-2 mb-6">
            {BENEFITS.map(b => (
              <div key={b} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <CheckCircle2 className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                {b}
              </div>
            ))}
          </div>

          <Card className="shadow-xl border-border/50">
            <CardContent className="p-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="flex items-center gap-2 p-3 bg-destructive/10 text-destructive rounded-lg text-sm">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="fullName">Nom complet</Label>
                    <Input id="fullName" value={form.fullName} onChange={e => update("fullName", e.target.value)} placeholder="Jean-Pierre Mboumba" required data-testid="input-full-name" />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="orgName">Nom de votre organisation</Label>
                    <Input id="orgName" value={form.organizationName} onChange={e => update("organizationName", e.target.value)} placeholder="Ministere de la Sante Gabon" required data-testid="input-organization-name" />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="email">Email professionnel</Label>
                    <Input id="email" type="email" value={form.email} onChange={e => update("email", e.target.value)} placeholder="vous@organisation.ga" required autoComplete="email" data-testid="input-email" />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="password">Mot de passe</Label>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        value={form.password}
                        onChange={e => update("password", e.target.value)}
                        placeholder="Minimum 8 caracteres"
                        required
                        minLength={8}
                        autoComplete="new-password"
                        data-testid="input-password"
                      />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                <Button type="submit" className="w-full h-11" disabled={loading} data-testid="button-submit-register">
                  {loading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Creation en cours...
                    </div>
                  ) : "Creer mon espace gratuit"}
                </Button>

                <p className="text-xs text-center text-muted-foreground">
                  En creant un compte, vous acceptez nos conditions d'utilisation et la politique de confidentialite.
                </p>
              </form>
            </CardContent>
          </Card>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Deja un compte ?{" "}
            <Link href="/login" className="text-primary font-semibold hover:underline" data-testid="link-login">
              Se connecter
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
