import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useFarms } from "@/hooks/useFarm";
import { useCropHealth } from "@/hooks/useCropHealth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import {
  Leaf,
  Search,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Loader2,
  Sparkles,
  Calendar,
  Trash2,
} from "lucide-react";
import { format } from "date-fns";

export default function CropHealth() {
  const { data: farms } = useFarms();
  const farm = farms?.[0];
  const { data: records, addRecord, deleteRecord } = useCropHealth(farm?.id);

  const [analyzing, setAnalyzing] = useState(false);
  const [cropName, setCropName] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [result, setResult] = useState<{
    health_score: number;
    disease_detected: string;
    confidence: number;
    recommendations: string;
  } | null>(null);

  const analyzeHealth = async () => {
    if (!cropName.trim() || !farm) {
      toast({ title: "Please enter crop name", variant: "destructive" });
      return;
    }

    setAnalyzing(true);
    setResult(null);

    try {
      const { data, error } = await supabase.functions.invoke("analyze-crop", {
        body: { cropName, symptoms, imageDescription: symptoms },
      });

      if (error) throw error;

      setResult(data);

      // Save to database
      addRecord.mutate({
        farm_id: farm.id,
        crop_name: cropName,
        health_score: data.health_score,
        disease_detected: data.disease_detected,
        disease_confidence: data.confidence,
        recommendations: data.recommendations,
        image_url: null,
      });
    } catch (error) {
      console.error("Analysis error:", error);
      toast({
        title: "Analysis failed",
        description: error instanceof Error ? error.message : "Please try again",
        variant: "destructive",
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const getHealthColor = (score: number) => {
    if (score >= 80) return "text-success";
    if (score >= 50) return "text-warning";
    return "text-destructive";
  };

  const getHealthIcon = (score: number) => {
    if (score >= 80) return <CheckCircle2 className="w-6 h-6 text-success" />;
    if (score >= 50) return <AlertTriangle className="w-6 h-6 text-warning" />;
    return <XCircle className="w-6 h-6 text-destructive" />;
  };

  return (
    <div className="workspace-module workspace-crop-health">
      <main className="workspace-module-main">
        <div className="container mx-auto px-4">
          <div className="workspace-page-heading">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-4">
              <Leaf className="w-4 h-4" />
              AI-Powered Analysis
            </div>
            <h1 className="text-3xl lg:text-4xl font-bold text-foreground mb-2">
              Crop Health Monitoring
            </h1>
            <p className="text-muted-foreground">
              Use AI to detect diseases and get personalized recommendations
            </p>
          </div>

          <div className="workspace-crop-layout grid lg:grid-cols-2 gap-8">
            {/* Analysis Form */}
            <Card className="workspace-crop-analysis">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-primary" />
                  Analyze Crop Health
                </CardTitle>
                <CardDescription>
                  Enter crop details to get an AI-powered health assessment
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="cropName">Crop Name</Label>
                  <Input
                    id="cropName"
                    placeholder="e.g., Tomato, Wheat, Rice"
                    value={cropName}
                    onChange={(e) => setCropName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="symptoms">Symptoms / Observations</Label>
                  <Textarea
                    id="symptoms"
                    placeholder="Describe any visible symptoms, discoloration, wilting, spots, etc."
                    value={symptoms}
                    onChange={(e) => setSymptoms(e.target.value)}
                    rows={4}
                  />
                </div>
                <Button
                  onClick={analyzeHealth}
                  disabled={analyzing || !farm}
                  className="w-full"
                >
                  {analyzing ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Search className="w-4 h-4 mr-2" />
                      Analyze Health
                    </>
                  )}
                </Button>

                {/* Result */}
                {result && (
                  <div className="mt-6 p-4 bg-muted rounded-lg space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {getHealthIcon(result.health_score)}
                        <span className="font-semibold">Health Score</span>
                      </div>
                      <span className={`text-2xl font-bold ${getHealthColor(result.health_score)}`}>
                        {result.health_score}%
                      </span>
                    </div>
                    <Progress value={result.health_score} className="h-3" />

                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Disease Detected</p>
                      <Badge variant={result.disease_detected === "Healthy" ? "default" : "destructive"}>
                        {result.disease_detected}
                      </Badge>
                      <span className="text-sm text-muted-foreground ml-2">
                        ({result.confidence}% confidence)
                      </span>
                    </div>

                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Recommendations</p>
                      <p className="text-foreground">{result.recommendations}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* History */}
            <Card className="workspace-crop-history">
              <CardHeader>
                <CardTitle>Analysis History</CardTitle>
                <CardDescription>Previous health assessments</CardDescription>
              </CardHeader>
              <CardContent>
                {!records?.length ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Leaf className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No analysis records yet</p>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[500px] overflow-y-auto">
                    {records.map((record) => (
                      <div
                        key={record.id}
                        className="p-4 bg-muted/50 rounded-lg border border-border"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h4 className="font-semibold">{record.crop_name}</h4>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Calendar className="w-3 h-3" />
                              {format(new Date(record.analyzed_at), "PPp")}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`font-bold ${getHealthColor(record.health_score || 0)}`}>
                              {record.health_score}%
                            </span>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => deleteRecord.mutate(record.id)}
                            >
                              <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                          </div>
                        </div>
                        {record.disease_detected && (
                          <Badge
                            variant={record.disease_detected === "Healthy" ? "default" : "destructive"}
                            className="mb-2"
                          >
                            {record.disease_detected}
                          </Badge>
                        )}
                        {record.recommendations && (
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {record.recommendations}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
