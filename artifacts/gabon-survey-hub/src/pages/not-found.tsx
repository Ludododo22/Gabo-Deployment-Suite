import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Globe, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="text-center">
        <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Globe className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-6xl font-black text-foreground mb-2">404</h1>
        <p className="text-xl font-bold text-foreground mb-2">Page introuvable</p>
        <p className="text-muted-foreground mb-8 text-sm">
          La page que vous recherchez n'existe pas ou a ete deplacee.
        </p>
        <Link href="/">
          <Button className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            Retour a l'accueil
          </Button>
        </Link>
      </div>
    </div>
  );
}
