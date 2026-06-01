import AppLayout from "@/components/layout/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useListSurveys } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Clipboard, MapPin, ArrowRight, CheckCircle2, Clock } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export default function MyMissions() {
  const { data: surveys, isLoading } = useListSurveys({ status: "published" as any });

  return (
    <AppLayout>
      <div className="p-6 space-y-6 max-w-3xl mx-auto">
        <div>
          <h1 className="text-2xl font-black text-foreground">Mes Missions</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Enquetes assignees a votre profil</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {[
            { label: "Missions actives", value: surveys?.length ?? 0, icon: Clipboard, color: "bg-primary/10 text-primary" },
            { label: "Completees", value: 0, icon: CheckCircle2, color: "bg-emerald-50 text-emerald-600" },
          ].map(card => (
            <Card key={card.label} className="border-border/50">
              <CardContent className="p-4 flex items-center gap-3">
                <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0", card.color)}>
                  <card.icon className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xl font-black text-foreground">{card.value}</p>
                  <p className="text-xs text-muted-foreground">{card.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {isLoading ? (
          <div className="space-y-3">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}</div>
        ) : surveys?.length === 0 ? (
          <div className="text-center py-16 bg-muted/30 rounded-xl border-2 border-dashed border-border">
            <Clipboard className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-40" />
            <p className="text-sm font-medium text-muted-foreground">Aucune mission assignee</p>
            <p className="text-xs text-muted-foreground mt-1">Contactez votre chef d'equipe</p>
          </div>
        ) : (
          <div className="space-y-3">
            {surveys?.map((survey: any, i: number) => (
              <motion.div
                key={survey.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
              >
                <Card className="border-border/50 hover:shadow-md hover:border-primary/20 transition-all duration-200">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-bold text-foreground">{survey.title}</h3>
                          <Badge className="text-xs bg-emerald-100 text-emerald-700">Active</Badge>
                        </div>
                        {survey.description && <p className="text-xs text-muted-foreground mb-2">{survey.description}</p>}
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{survey.questionCount ?? 0} questions</span>
                          {survey.geofencingEnabled && <span className="flex items-center gap-1 text-primary"><MapPin className="w-3 h-3" />Zone geofencee</span>}
                        </div>
                      </div>
                      <Link href={`/survey/${survey.id}/fill`}>
                        <Button size="sm" className="gap-1.5 flex-shrink-0" data-testid={`button-start-mission-${survey.id}`}>
                          Commencer <ArrowRight className="w-3.5 h-3.5" />
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
