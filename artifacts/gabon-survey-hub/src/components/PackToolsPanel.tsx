import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  ALL_TOOLS, TOOL_CATEGORY_LABELS, PACK_LABELS, PACK_COLORS, PACK_ORDER,
  isFeatureAvailable, getNextPack, type PackTier,
} from "@/lib/packFeatures";
import { CheckCircle2, Lock, ChevronDown, ChevronUp, Zap, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLocation } from "wouter";

interface PackToolsPanelProps {
  userPack: PackTier;
}

const CATEGORY_ORDER = ["questions", "logique", "qualite", "partage", "export", "integration"];

export default function PackToolsPanel({ userPack }: PackToolsPanelProps) {
  const [, navigate] = useLocation();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    questions: true,
    logique: false,
    qualite: false,
    partage: false,
    export: false,
    integration: false,
  });

  const nextPack = getNextPack(userPack);

  const byCategory = CATEGORY_ORDER.reduce<Record<string, typeof ALL_TOOLS>>((acc, cat) => {
    acc[cat] = ALL_TOOLS.filter(t => t.category === cat);
    return acc;
  }, {});

  const totalAvailable = ALL_TOOLS.filter(t => isFeatureAvailable(t.minPack, userPack)).length;
  const totalLocked = ALL_TOOLS.length - totalAvailable;

  return (
    <div className="space-y-3">
      <div className={cn("rounded-xl p-3 border", PACK_COLORS[userPack])}>
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4" />
            <span className="text-sm font-bold">Plan {PACK_LABELS[userPack]}</span>
          </div>
          <Badge className={cn("text-xs border", PACK_COLORS[userPack])}>Actif</Badge>
        </div>
        <p className="text-xs opacity-70">
          {totalAvailable} outils actifs · {totalLocked > 0 ? `${totalLocked} verrouilles` : "Acces complet"}
        </p>
      </div>

      {nextPack && (
        <div className="rounded-lg border border-dashed border-border p-3 bg-muted/20">
          <p className="text-xs font-semibold text-foreground mb-1">
            Passez au plan {PACK_LABELS[nextPack]}
          </p>
          <p className="text-xs text-muted-foreground mb-2">
            Debloquez {ALL_TOOLS.filter(t => t.minPack === nextPack).length} outils supplementaires
          </p>
          <Button
            size="sm"
            variant="outline"
            className="w-full h-7 text-xs gap-1"
            onClick={() => navigate("/pricing")}
          >
            Voir les offres <ArrowRight className="w-3 h-3" />
          </Button>
        </div>
      )}

      <div className="space-y-2">
        {CATEGORY_ORDER.map(cat => {
          const tools = byCategory[cat] ?? [];
          const availableCount = tools.filter(t => isFeatureAvailable(t.minPack, userPack)).length;
          const isOpen = expanded[cat];

          return (
            <Collapsible key={cat} open={isOpen} onOpenChange={v => setExpanded(e => ({ ...e, [cat]: v }))}>
              <CollapsibleTrigger className="w-full">
                <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-muted/40 hover:bg-muted/70 transition-colors cursor-pointer">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-foreground">{TOOL_CATEGORY_LABELS[cat]}</span>
                    <Badge variant="secondary" className="text-xs px-1.5 py-0">
                      {availableCount}/{tools.length}
                    </Badge>
                  </div>
                  {isOpen ? <ChevronUp className="w-3.5 h-3.5 text-muted-foreground" /> : <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />}
                </div>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div className="mt-1 space-y-1 pl-1">
                  {tools.map(tool => {
                    const available = isFeatureAvailable(tool.minPack, userPack);
                    return (
                      <div
                        key={tool.id}
                        className={cn(
                          "flex items-start gap-2 px-2 py-2 rounded-lg",
                          available ? "bg-background" : "opacity-50"
                        )}
                      >
                        <div className={cn(
                          "w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5",
                          available ? "text-emerald-600" : "text-muted-foreground"
                        )}>
                          {available
                            ? <CheckCircle2 className="w-3.5 h-3.5" />
                            : <Lock className="w-3.5 h-3.5" />
                          }
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <p className={cn("text-xs font-medium leading-tight", available ? "text-foreground" : "text-muted-foreground")}>
                              {tool.label}
                            </p>
                            {!available && (
                              <Badge className={cn("text-xs border px-1 py-0", PACK_COLORS[tool.minPack])}>
                                {PACK_LABELS[tool.minPack]}
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground leading-tight mt-0.5">{tool.description}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CollapsibleContent>
            </Collapsible>
          );
        })}
      </div>
    </div>
  );
}
