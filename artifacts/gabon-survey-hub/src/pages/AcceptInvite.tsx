import { useState } from "react";
import { useLocation, useParams } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Globe, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

export default function AcceptInvite() {
  const { token } = useParams();
  const [, navigate] = useLocation();
  const { setToken } = useAuth();
  const [form, setForm] = useState({ fullName: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (form.password.length < 8) { setError("Minimum 8 caracteres"); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/users/accept-invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, ...form }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Erreur"); return; }
      setToken(data.token);
      toast.success("Bienvenue dans l'equipe !");
      navigate("/dashboard");
    } catch {
      setError("Erreur reseau.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
          <div className="text-center mb-8">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center mx-auto mb-3">
              <Globe className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-2xl font-black text-foreground">Vous etes invite !</h1>
            <p className="text-muted-foreground mt-1 text-sm">Completez votre profil pour rejoindre l'equipe</p>
          </div>
          <Card className="shadow-xl">
            <CardContent className="p-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="flex items-center gap-2 p-3 bg-destructive/10 text-destructive rounded-lg text-sm">
                    <AlertCircle className="w-4 h-4" />
                    {error}
                  </div>
                )}
                <div className="space-y-1.5">
                  <Label>Votre nom complet</Label>
                  <Input value={form.fullName} onChange={e => setForm(f => ({ ...f, fullName: e.target.value }))} placeholder="Nom Prenom" required data-testid="input-full-name" />
                </div>
                <div className="space-y-1.5">
                  <Label>Choisir un mot de passe</Label>
                  <Input type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="Minimum 8 caracteres" required minLength={8} data-testid="input-password" />
                </div>
                <Button type="submit" className="w-full" disabled={loading} data-testid="button-accept-invite">
                  {loading ? "Creation..." : "Rejoindre l'equipe"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
