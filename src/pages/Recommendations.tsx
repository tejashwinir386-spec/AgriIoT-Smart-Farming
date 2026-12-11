import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useFarms } from "@/hooks/useFarm";
import { useSensors } from "@/hooks/useSensors";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import {
  Sparkles,
  Loader2,
  Droplets,
  Bug,
  Leaf,
  Scissors,
  Lightbulb,
  RefreshCw,
  Clock,
  ArrowRight,
} from "lucide-react";

interface Recommendation {
  title: string;
  description: string;
  priority: "high" | "medium" | "low";
  category: string;
  timing: string;
}

interface AIResponse {
  recommendations: Recommendation[];
  summary: string;
}

const categoryIcons: Record<string, React.ReactNode> = {
  irrigation: <Droplets className="w-5 h-5" />,
  pest_control: <Bug className="w-5 h-5" />,
  fertilization: <Leaf className="w-5 h-5" />,
  harvest: <Scissors className="w-5 h-5" />,
  general: <Lightbulb className="w-5 h-5" />,
};

const priorityColors: Record<string, string> = {
  high: "bg-destructive text-destructive-foreground",
  medium: "bg-warning text-warning-foreground",
  low: "bg-muted text-muted-foreground",
};

export default function Recommendations() {
  const { data: farms } = useFarms();
  const farm = farms?.[0];
  const { data: sensors } = useSensors(farm?.id);

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AIResponse | null>(null);

  const getRecommendations = async () => {
    if (!farm) {
      toast({ title: "No farm configured", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      const sensorData = sensors?.map((s) => ({
        name: s.name,
        type: s.type,
        value: s.last_reading,
        unit: s.unit,
      })) || [];

      const { data, error } = await supabase.functions.invoke("ai-recommendations", {
        body: {
          farmData: {
            name: farm.name,
            crop_type: farm.crop_type,
            area_size: farm.area_size,
            area_unit: farm.area_unit,
            location: farm.location,
          },
          sensorData,
          weatherData: {
            conditions: null,
            temperature: sensors?.find((sensor) => sensor.type === "temperature")?.last_reading ?? null,
            humidity: sensors?.find((sensor) => sensor.type === "humidity")?.last_reading ?? null,
            rainfall: sensors?.find((sensor) => sensor.type === "rainfall")?.last_reading ?? null,
          },
          context: "General farm optimization and productivity improvement",
        },
      });

      if (error) throw error;
      setResult(data);
    } catch (error) {
      console.error("Recommendations error:", error);
      toast({
        title: "Failed to get recommendations",
        description: error instanceof Error ? error.message : "Please try again",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="workspace-module workspace-recommendations">
      <main className="workspace-module-main">
        <div className="container mx-auto px-4">
          <div className="workspace-page-heading">
            <div>
              <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-4">
                <Sparkles className="w-4 h-4" />
                AI-Powered Insights
              </div>
              <h1 className="text-3xl lg:text-4xl font-bold text-foreground mb-2">
                AI Recommendations
              </h1>
              <p className="text-muted-foreground">
                Get personalized suggestions to optimize your farm
              </p>
            </div>

            <Button onClick={getRecommendations} disabled={loading || !farm}>
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Get Recommendations
                </>
              )}
            </Button>
          </div>

          {!result && !loading && (
            <Card className="max-w-2xl mx-auto">
              <CardContent className="py-16 text-center">
                <div className="w-20 h-20 mx-auto mb-6 bg-primary/10 rounded-full flex items-center justify-center">
                  <Sparkles className="w-10 h-10 text-primary" />
                </div>
                <h2 className="text-2xl font-bold text-foreground mb-3">
                  Get AI-Powered Farm Insights
                </h2>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                  Our AI analyzes your sensor data, weather conditions, and farm details
                  to provide actionable recommendations.
                </p>
                <Button size="lg" onClick={getRecommendations} disabled={!farm}>
                  <Sparkles className="w-5 h-5 mr-2" />
                  Generate Recommendations
                </Button>
              </CardContent>
            </Card>
          )}

          {loading && (
            <div className="flex flex-col items-center justify-center py-16">
              <Loader2 className="w-12 h-12 animate-spin text-primary mb-4" />
              <p className="text-muted-foreground">Analyzing your farm data...</p>
            </div>
          )}

          {result && (
            <div className="space-y-6">
              {/* Summary */}
              <Card className="workspace-ai-summary bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
                <CardContent className="py-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Sparkles className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground mb-2">AI Summary</h3>
                      <p className="text-muted-foreground">{result.summary}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Recommendations */}
              <div className="workspace-ai-results grid md:grid-cols-2 gap-4">
                {result.recommendations.map((rec, index) => (
                  <Card key={index} className="hover:shadow-lg transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                            {categoryIcons[rec.category] || <Lightbulb className="w-5 h-5 text-primary" />}
                          </div>
                          <div>
                            <CardTitle className="text-base">{rec.title}</CardTitle>
                            <CardDescription className="capitalize">{rec.category.replace("_", " ")}</CardDescription>
                          </div>
                        </div>
                        <Badge className={priorityColors[rec.priority]}>
                          {rec.priority}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <p className="text-sm text-muted-foreground">{rec.description}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        <span>{rec.timing}</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <div className="text-center">
                <Button variant="outline" onClick={getRecommendations} disabled={loading}>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Refresh Recommendations
                </Button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
