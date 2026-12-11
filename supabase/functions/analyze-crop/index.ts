import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { cropName, symptoms, imageDescription } = await req.json();
    const AI_API_KEY = Deno.env.get("AI_API_KEY");
    
    if (!AI_API_KEY) {
      throw new Error("AI_API_KEY is not configured");
    }

    const prompt = `You are an agricultural AI expert specializing in crop disease detection and plant health analysis.

Analyze the following crop information and provide a detailed health assessment:

Crop: ${cropName}
Symptoms described: ${symptoms || "No specific symptoms provided"}
Visual description: ${imageDescription || "No visual description provided"}

Provide your response in EXACTLY the following JSON format.
IMPORTANT: Return ONLY the raw JSON. Do not include markdown code blocks, explanations, or any other text.

{
  "health_score": <number 0-100>,
  "disease_detected": "<disease name or 'Healthy' if no disease>",
  "confidence": <number 0-100>,
  "recommendations": "<detailed recommendations for treatment or maintenance>"
}

Be specific and actionable in your recommendations. If the crop appears healthy, provide preventive care tips.`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${AI_API_KEY}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: prompt }]
        }]
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Gemini API error:", errorData);
      throw new Error(`Gemini API error: ${response.status} - ${JSON.stringify(errorData)}`);
    }

    const data = await response.json();
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!content) {
      throw new Error("Empty response from AI");
    }

    // Advanced JSON parsing (remove markdown blocks if present)
    const jsonString = content.replace(/```json/g, "").replace(/```/g, "").trim();
    const jsonMatch = jsonString.match(/\{[\s\S]*\}/);
    
    if (!jsonMatch) {
      console.error("AI returned non-JSON content:", content);
      throw new Error("Failed to parse AI response as JSON");
    }

    const analysis = JSON.parse(jsonMatch[0]);

    return new Response(JSON.stringify(analysis), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("analyze-crop error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
